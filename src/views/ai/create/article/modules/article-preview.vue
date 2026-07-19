<template>
  <div class="box-border flex h-full flex-col">
    <div class="mb-1 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <div class="text-base font-medium">文章预览</div>
        <span v-if="loading" class="text-xs text-primary">生成中…</span>
      </div>
      <div class="flex flex-wrap items-center gap-2">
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
        <ElButton size="small" :disabled="!displayMarkdown.trim()" @click="handleCopy">
          复制
        </ElButton>
        <ElButton
          size="small"
          type="primary"
          :disabled="!displayMarkdown.trim()"
          @click="handleDownload"
        >
          下载 MD
        </ElButton>
      </div>
    </div>
    <div class="mb-3 text-xs text-g-500">同组内多次尝试仅便于对比，每次生成互不影响</div>
    <div
      v-if="activeVersion?.prompt"
      class="mb-2 truncate text-xs text-g-500"
      :title="activeVersion.prompt"
    >
      第 {{ activeIndex + 1 }} 次尝试：{{ activeVersion.prompt }}
    </div>
    <div
      class="relative min-h-0 flex-1 overflow-auto rounded-lg border border-g-300 bg-g-100/40 p-4"
    >
      <div
        v-if="!displayMarkdown.trim()"
        class="flex h-full min-h-80 flex-col items-center justify-center text-g-500"
      >
        <ArtSvgIcon icon="ri:article-line" class="mb-2 text-4xl" />
        <div class="text-sm">{{ loading ? '正在生成文章…' : '填写参数后生成文章' }}</div>
      </div>
      <ChatMarkdown v-else :content="displayMarkdown" />
    </div>
  </div>
</template>

<script setup lang="ts">
  /**
   * 文章预览：Markdown 渲染 + 同组多次尝试切换。
   * 故意不用全屏 v-loading，避免挡住流式内容逐步展示。
   */
  import FileSaver from 'file-saver'
  import ChatMarkdown from '@/views/ai/chat/modules/chat-markdown.vue'

  interface Props {
    loading?: boolean
    /** 同组内各次生成，按时间正序 */
    versions: Api.AiArticle.AiArticleVersion[]
    /** 当前预览的尝试下标 */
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

  const activeVersion = computed(() => props.versions[props.activeIndex])
  const displayMarkdown = computed(() => activeVersion.value?.markdown || '')

  const versionOptions = computed(() =>
    props.versions.map((_, index) => ({
      label: `第 ${index + 1} 次`,
      value: index
    }))
  )

  /** 切换尝试仅影响预览，不改变后续生成参数 */
  const handleVersionChange = (value: string | number | boolean | undefined) => {
    if (value === undefined) return
    emit('update:activeIndex', Number(value))
  }

  /** 复制当前预览正文到剪贴板 */
  const handleCopy = async () => {
    if (!displayMarkdown.value.trim()) return
    try {
      await navigator.clipboard.writeText(displayMarkdown.value)
      ElMessage.success('已复制到剪贴板')
    } catch {
      ElMessage.error('复制失败')
    }
  }

  /** 下载当前预览为 .md 文件 */
  const handleDownload = () => {
    if (!displayMarkdown.value.trim()) return
    const blob = new Blob([displayMarkdown.value], { type: 'text/markdown;charset=utf-8' })
    FileSaver.saveAs(blob, `article-v${props.activeIndex + 1}.md`)
    ElMessage.success('已开始下载')
  }
</script>
