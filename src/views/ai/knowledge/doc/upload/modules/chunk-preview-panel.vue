<template>
  <div class="chunk-preview-panel h-full min-h-0 flex flex-col overflow-hidden">
    <div class="flex-cb shrink-0 mb-3">
      <div class="text-sm font-medium">分片预览</div>
      <span v-if="chunks.length" class="text-xs text-g-500">共 {{ chunks.length }} 个分片</span>
    </div>
    <div v-if="loading" class="flex-1 flex-c">
      <ElIcon class="is-loading text-xl"><Loading /></ElIcon>
    </div>
    <ElEmpty v-else-if="!chunks.length" description="选择文件后预览分片结果" class="flex-1" />
    <div v-else class="flex-1 min-h-0 overflow-hidden">
      <ElScrollbar class="h-full">
        <div
          v-for="(chunk, index) in chunks"
          :key="index"
          class="mb-3 p-3 rounded-lg border border-g-300 bg-g-100/30"
        >
          <div class="flex-cb mb-2 text-xs text-g-500">
            <span class="font-medium text-g-700">分片 #{{ index + 1 }}</span>
            <span>{{ getSeparateDocText(chunk).length }} 字符</span>
          </div>
          <div class="text-sm whitespace-pre-wrap break-words text-g-700 leading-relaxed">
            {{ getSeparateDocText(chunk) }}
          </div>
        </div>
      </ElScrollbar>
    </div>
  </div>
</template>

<script setup lang="ts">
  /** 上传向导 Step2 右侧：分片预览面板 */
  import { Loading } from '@element-plus/icons-vue'
  import { getSeparateDocText } from '@/views/ai/knowledge/utils/slice-config'

  interface Props {
    /** 分片预览结果列表 */
    chunks: Api.AiKnowledgeDocManage.SeparateDocumentItem[]
    /** 预览 loading 状态 */
    loading?: boolean
  }

  defineProps<Props>()
</script>
