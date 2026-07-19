<template>
  <div class="box-border flex h-full flex-col">
    <div class="mb-1 text-base font-medium">图片预览</div>
    <div class="mb-3 text-xs text-g-500">同组内多次尝试仅便于对比，每次生成互不影响</div>
    <div
      v-loading="loading"
      class="relative min-h-0 flex-1 overflow-auto rounded-lg border border-g-300 bg-g-100/40"
    >
      <div
        v-if="!loading && rounds.length === 0"
        class="flex h-full min-h-80 flex-col items-center justify-center text-g-500"
      >
        <ArtSvgIcon icon="ri:image-line" class="mb-2 text-4xl" />
        <div class="text-sm">请生成图片进行预览</div>
      </div>

      <div v-else class="flex flex-col gap-6 p-4">
        <div v-for="(round, roundIndex) in rounds" :key="`round-${roundIndex}`" class="space-y-3">
          <div class="flex items-start gap-2">
            <span class="shrink-0 rounded bg-g-200 px-2 py-0.5 text-xs text-g-600">
              第 {{ roundIndex + 1 }} 次尝试
            </span>
            <span class="min-w-0 flex-1 truncate text-sm text-g-700" :title="round.content || ''">
              {{ round.content || '未命名提示词' }}
            </span>
          </div>
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div
              v-for="(item, index) in round.images"
              :key="`${roundIndex}-${item.url || item.message}-${index}`"
              class="overflow-hidden rounded-lg border border-g-300 bg-white"
            >
              <template v-if="item.success && item.url">
                <ElImage
                  :src="item.url"
                  fit="contain"
                  class="h-64 w-full"
                  :preview-src-list="previewUrls"
                  :initial-index="previewIndex(roundIndex, index)"
                />
                <div class="flex items-center justify-between px-3 py-2">
                  <span class="text-xs text-g-500">图片 {{ index + 1 }}</span>
                  <ElButton size="small" type="primary" link @click="handleDownload(item.url!)">
                    下载
                  </ElButton>
                </div>
              </template>
              <div v-else class="flex h-64 flex-col items-center justify-center px-4 text-center">
                <ArtSvgIcon icon="ri:error-warning-line" class="mb-2 text-2xl text-danger" />
                <div class="text-sm text-g-600">{{ item.message || '生成失败' }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  /**
   * 图片预览：按「第 N 次尝试」纵向堆叠展示同组多轮结果。
   * previewUrls / previewIndex 用于 ElImage 大图预览时跨轮连续翻页。
   */
  interface Props {
    loading?: boolean
    rounds: Api.AiPainting.AiImageRound[]
  }

  const props = withDefaults(defineProps<Props>(), {
    loading: false,
    rounds: () => []
  })

  /** 所有成功图片 URL，供大图预览列表使用 */
  const previewUrls = computed(() =>
    props.rounds.flatMap((round) =>
      round.images.filter((item) => item.success && item.url).map((item) => item.url!)
    )
  )

  /** 计算某张图在全局 previewUrls 中的起始下标 */
  const previewIndex = (roundIndex: number, imageIndex: number) => {
    let cursor = 0
    for (let r = 0; r < roundIndex; r++) {
      const images = props.rounds[r]?.images || []
      for (const item of images) {
        if (item.success && item.url) {
          cursor++
        }
      }
    }
    const currentRound = props.rounds[roundIndex]?.images || []
    for (let i = 0; i < imageIndex; i++) {
      if (currentRound[i]?.success && currentRound[i]?.url) {
        cursor++
      }
    }
    return cursor
  }

  /** 触发浏览器下载（同源或带 download 属性的直链） */
  const handleDownload = (url: string) => {
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener'
    const name = url.split('?')[0]?.split('/').pop() || 'ai-image.png'
    link.download = name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
</script>
