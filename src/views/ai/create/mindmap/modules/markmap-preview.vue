<template>
  <div class="box-border flex h-full flex-col">
    <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <div class="text-base font-medium">思维导图预览</div>
        <!-- 流式生成中不盖遮罩，仅提示，否则看不到一点一点渲染 -->
        <span v-if="loading" class="text-xs text-primary">生成中…</span>
      </div>
      <!-- 同组多版时切换查看；仅影响预览，不改变后端会话历史 -->
      <ElRadioGroup
        v-if="versions.length > 1"
        :model-value="activeIndex"
        size="small"
        @change="handleVersionChange"
      >
        <ElRadioButton v-for="opt in versionOptions" :key="opt.value" :value="opt.value">
          {{ opt.label }}
        </ElRadioButton>
      </ElRadioGroup>
    </div>
    <div class="mb-3 text-xs text-g-500">同组可续写修改；生成时导图会随流式内容逐步展开</div>
    <div
      v-if="activeVersion?.prompt"
      class="mb-2 truncate text-xs text-g-500"
      :title="activeVersion.prompt"
    >
      第 {{ activeIndex + 1 }} 版提示词：{{ activeVersion.prompt }}
    </div>
    <div
      ref="containerRef"
      class="relative min-h-0 flex-1 overflow-hidden rounded-lg border border-g-300 bg-g-100/40"
    >
      <div
        v-if="!displayMarkdown.trim()"
        class="absolute inset-0 z-1 flex min-h-80 flex-col items-center justify-center text-g-500"
      >
        <ArtSvgIcon icon="ri:node-tree" class="mb-2 text-4xl" />
        <div class="text-sm">{{ loading ? '正在生成思维导图…' : '输入主题后生成思维导图' }}</div>
      </div>
      <svg ref="svgRef" class="h-full min-h-80 w-full"></svg>
    </div>
  </div>
</template>

<script setup lang="ts">
  /**
   * Markmap 预览：Markdown 大纲 → SVG 思维导图。
   * 集成 markmap-toolbar（缩放/适配）并自定义 PNG 下载；流式渲染时节流 fit。
   */
  import { Transformer } from 'markmap-lib'
  import { Toolbar } from 'markmap-toolbar'
  import { Markmap } from 'markmap-view'
  import FileSaver from 'file-saver'
  import 'markmap-toolbar/dist/style.css'

  interface Props {
    loading?: boolean
    /** 同组内各版导图，按生成时间正序 */
    versions: Api.AiMindmap.AiMindmapVersion[]
    /** 当前预览的版本下标 */
    activeIndex: number
  }

  interface Emits {
    (e: 'update:activeIndex', value: number): void
  }

  const props = withDefaults(defineProps<Props>(), {
    loading: false,
    versions: () => [],
    activeIndex: 0
  })

  const emit = defineEmits<Emits>()

  const svgRef = ref<SVGSVGElement | null>(null)
  const containerRef = ref<HTMLElement | null>(null)
  const transformer = new Transformer()
  let mm: Markmap | null = null
  let toolbar: Toolbar | null = null
  let rafId = 0
  /** 流式过程中节流 fit，避免每块都重排导致看起来像等全部完成才刷新 */
  let lastFitAt = 0
  const FIT_INTERVAL_MS = 400

  const activeVersion = computed(() => props.versions[props.activeIndex])
  const displayMarkdown = computed(() => activeVersion.value?.markdown || '')

  const versionOptions = computed(() =>
    props.versions.map((_, index) => ({
      label: `第 ${index + 1} 版`,
      value: index
    }))
  )

  /** 切换版本仅影响预览，不改变后端会话历史 */
  const handleVersionChange = (value: string | number | boolean | undefined) => {
    if (value === undefined) return
    emit('update:activeIndex', Number(value))
  }

  /**
   * 将当前 SVG 导图导出为 PNG。
   * markmap-toolbar 本身无下载能力，通过 register 自定义按钮触发本方法。
   */
  const downloadAsPng = async () => {
    if (!svgRef.value || !displayMarkdown.value.trim()) {
      ElMessage.warning('暂无可下载的导图')
      return
    }
    try {
      await mm?.fit()
      const svg = svgRef.value
      const bbox = svg.getBBox()
      const padding = 24
      const width = Math.max(1, Math.ceil(bbox.width + padding * 2))
      const height = Math.max(1, Math.ceil(bbox.height + padding * 2))

      const clone = svg.cloneNode(true) as SVGSVGElement
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
      clone.setAttribute('width', String(width))
      clone.setAttribute('height', String(height))
      clone.setAttribute('viewBox', `${bbox.x - padding} ${bbox.y - padding} ${width} ${height}`)

      // 导出时铺白底，避免透明背景在查看器里发黑
      const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
      bg.setAttribute('x', String(bbox.x - padding))
      bg.setAttribute('y', String(bbox.y - padding))
      bg.setAttribute('width', String(width))
      bg.setAttribute('height', String(height))
      bg.setAttribute('fill', '#ffffff')
      clone.insertBefore(bg, clone.firstChild)

      const xml = new XMLSerializer().serializeToString(clone)
      const svgUrl = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }))

      const scale = 2
      const img = new Image()
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = () => reject(new Error('导图转图片失败'))
        img.src = svgUrl
      })

      const canvas = document.createElement('canvas')
      canvas.width = width * scale
      canvas.height = height * scale
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        throw new Error('无法创建画布')
      }
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(svgUrl)

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((result) => resolve(result), 'image/png')
      })
      if (!blob) {
        throw new Error('PNG 生成失败')
      }
      FileSaver.saveAs(blob, `mindmap-v${props.activeIndex + 1}.png`)
      ElMessage.success('已开始下载')
    } catch (error) {
      ElMessage.error((error as Error).message || '下载失败')
    }
  }

  /** 创建 Markmap 实例，并挂上 toolbar（缩放 + 自定义下载） */
  const ensureMarkmap = async () => {
    if (!svgRef.value || !containerRef.value) return null
    if (!mm) {
      mm = Markmap.create(svgRef.value)
      toolbar = new Toolbar()
      toolbar.showBrand = false
      // download：自定义导出 PNG；不启用 dark，避免与站点主题冲突
      toolbar.register({
        id: 'download',
        title: '下载图片',
        content: Toolbar.icon('M10 2v8h-3l4 5 4-5h-3v-8zM3 16v2h14v-2z'),
        onClick: () => {
          void downloadAsPng()
        }
      })
      toolbar.setItems(['zoomIn', 'zoomOut', 'fit', 'download'])
      toolbar.attach(mm)
      const el = toolbar.el
      el.style.position = 'absolute'
      el.style.bottom = '0.75rem'
      el.style.right = '0.75rem'
      el.style.zIndex = '2'
      containerRef.value.append(el)
    }
    return mm
  }

  /** 将 markdown 转为导图数据并刷新；forceFit 时强制适配视口 */
  const renderMarkdown = async (md: string, forceFit = false) => {
    const instance = await ensureMarkmap()
    if (!instance) return
    const { root } = transformer.transform(md.trim() ? md : '# ')
    await instance.setData(root)
    const now = Date.now()
    // 流式中节流 fit；切换版本或生成结束时强制适配视口
    if (forceFit || !props.loading || now - lastFitAt >= FIT_INTERVAL_MS) {
      await instance.fit()
      lastFitAt = now
    }
  }

  /** 合并同一帧内多次 markdown 更新，减少重复 setData */
  const scheduleRender = (forceFit = false) => {
    if (rafId) cancelAnimationFrame(rafId)
    rafId = requestAnimationFrame(() => {
      void renderMarkdown(displayMarkdown.value, forceFit)
    })
  }

  watch(
    () => [displayMarkdown.value, props.activeIndex] as const,
    () => scheduleRender(false),
    { flush: 'post' }
  )

  // 生成结束做一次完整 fit，保证最终布局贴合容器
  watch(
    () => [props.loading, props.activeIndex] as const,
    ([loading], [prevLoading]) => {
      if (prevLoading && !loading) {
        scheduleRender(true)
      }
    }
  )

  onMounted(() => {
    scheduleRender(true)
  })

  onBeforeUnmount(() => {
    if (rafId) cancelAnimationFrame(rafId)
    toolbar?.el.remove()
    toolbar = null
    mm?.destroy()
    mm = null
  })
</script>
