<!-- Token 用量详情弹窗（只读） -->
<template>
  <ElDialog v-model="dialogVisible" title="Token 用量详情" width="60%" align-center>
    <ArtForm
      v-model="formData"
      label-width="130px"
      :span="12"
      :items="items"
      disabled
      :show-reset="false"
      :show-submit="false"
    />
  </ElDialog>
</template>

<script setup lang="ts">
  import { fetchGetAiTokenUsageDetail } from '@/api/ai/ai-token-usage'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'

  const platformDict = useDict('aiPlatform')

  interface Props {
    /** 弹窗可见性 */
    visible: boolean
    /** 用量记录 id */
    dataId: string
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const formData = reactive<Record<string, any>>({})

  /** 用量来源中文映射 */
  const usageSourceMap: Record<string, string> = {
    MODEL_REPORTED: '模型上报',
    LOCAL_ESTIMATED: '本地估算'
  }

  /** 详情表单字段（只读展示） */
  const items = computed(() => [
    { label: '会话 id', key: 'recordId', type: 'input' },
    { label: '用户 id', key: 'userId', type: 'input' },
    { label: '模型标识', key: 'model', type: 'input' },
    { label: 'API Key', key: 'apiKeyName', type: 'input' },
    { label: 'user 消息 id', key: 'userMessageId', type: 'input' },
    { label: 'assistant 消息 id', key: 'assistantMessageId', type: 'input' },
    { label: '厂商平台', key: 'platformLabel', type: 'input' },
    { label: '是否流式', key: 'streamLabel', type: 'input' },
    { label: '输入 Token', key: 'promptTokens', type: 'input' },
    { label: '输出 Token', key: 'completionTokens', type: 'input' },
    { label: '总 Token', key: 'totalTokens', type: 'input' },
    { label: '数据来源', key: 'usageSourceLabel', type: 'input' },
    { label: '总耗时(ms)', key: 'totalLatencyMs', type: 'input' },
    { label: '首 Token(ms)', key: 'firstTokenLatencyMs', type: 'input' },
    { label: '流式耗时(ms)', key: 'streamingDurationMs', type: 'input' },
    { label: '输出吞吐', key: 'tokensPerSecond', type: 'input' },
    { label: '开始时间', key: 'startedAt', type: 'input' },
    { label: '结束时间', key: 'completedAt', type: 'input' },
    { label: '记录时间', key: 'createTime', type: 'input' }
  ])

  /** 打开弹窗时加载详情并格式化展示字段 */
  watch(
    () => [props.visible, props.dataId],
    async ([visible, dataId]) => {
      if (!visible || !dataId) return
      const detail = await fetchGetAiTokenUsageDetail(String(dataId))
      Object.assign(formData, {
        ...detail,
        platformLabel: platformDict.getLabel(detail.platform || ''),
        streamLabel: detail.stream ? '是' : '否',
        usageSourceLabel: usageSourceMap[detail.usageSource || ''] || detail.usageSource || '-',
        tokensPerSecond: detail.tokensPerSecond
          ? `${detail.tokensPerSecond.toFixed(2)} tokens/s`
          : '-'
      })
    },
    { immediate: true }
  )
</script>
