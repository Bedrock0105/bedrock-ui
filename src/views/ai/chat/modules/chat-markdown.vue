<!-- AI 聊天 Markdown 渲染（仅 assistant 消息使用） -->
<template>
  <div v-highlight class="markdown-body chat-markdown" v-html="html" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { renderMarkdown } from '@/utils/markdown/render-markdown'

  defineOptions({ name: 'ChatMarkdown' })

  const props = defineProps<{
    /** Markdown 原文 */
    content: string
  }>()

  /** 解析并消毒后的 HTML */
  const html = computed(() => renderMarkdown(props.content))
</script>

<!-- markdown-body + 代码块卡片样式 + highlight.js 浅色语法主题 -->
<style lang="scss">
  @use '@/assets/styles/core/md.scss';
  @import 'highlight.js/styles/github.min.css';
</style>

<style scoped lang="scss">
  .chat-markdown {
    font-size: inherit;
    line-height: inherit;
    word-break: break-word;
  }
</style>
