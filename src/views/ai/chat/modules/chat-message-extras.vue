<!-- 消息气泡附加信息：附件等（后续可扩展知识库 / WebSearch） -->
<template>
  <div v-if="hasContent" class="chat-message-extras mt-2 w-full">
    <!-- 附件区 -->
    <div
      v-if="attachments?.length"
      class="flex flex-wrap gap-2"
      :class="alignEnd ? 'justify-end' : 'justify-start'"
    >
      <template v-for="(item, index) in attachments" :key="`${item.fileName}-${index}`">
        <a
          v-if="isImage(item.fileName)"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="block overflow-hidden rounded-lg border border-g-300 bg-g-100/40"
        >
          <img :src="item.url" :alt="item.fileName" class="max-h-28 max-w-[160px] object-cover" />
        </a>
        <a
          v-else
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex max-w-[200px] items-center gap-1.5 rounded-lg border border-g-300 bg-g-100/40 px-2.5 py-1.5 text-xs text-g-700 hover:border-theme/40"
        >
          <ArtSvgIcon :icon="fileIcon(item.fileName)" class="shrink-0 text-base text-theme" />
          <span class="truncate">{{ item.fileName }}</span>
        </a>
      </template>
    </div>
    <!-- 预留：知识库引用 / WebSearch 等 -->
    <slot />
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'ChatMessageExtras' })

  interface Props {
    attachments?: Api.AiChat.UserMessageAttachment[]
    /** 用户气泡右对齐 */
    alignEnd?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    attachments: () => [],
    alignEnd: false
  })

  const hasContent = computed(() => (props.attachments?.length ?? 0) > 0)

  const IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'])

  const isImage = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase() || ''
    return IMAGE_EXT.has(ext)
  }

  const fileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase() || ''
    const map: Record<string, string> = {
      pdf: 'ri:file-pdf-line',
      doc: 'ri:file-word-line',
      docx: 'ri:file-word-line',
      xls: 'ri:file-excel-line',
      xlsx: 'ri:file-excel-line',
      txt: 'ri:file-text-line',
      md: 'ri:markdown-line',
      ppt: 'ri:file-ppt-line',
      pptx: 'ri:file-ppt-line'
    }
    return map[ext] || 'ri:file-line'
  }
</script>
