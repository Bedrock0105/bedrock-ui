<!--
  管理端会话详情：会话元信息 + 历史消息（只读）
-->
<template>
  <ElDrawer v-model="dialogVisible" title="聊天记录详情" size="640px" destroy-on-close>
    <div v-loading="loading" class="flex h-full flex-col gap-4">
      <!-- 会话摘要 -->
      <div class="rounded-lg border border-g-300 px-3 py-2 text-sm">
        <div class="mb-1 text-base font-medium">{{ detail?.title || '未命名会话' }}</div>
        <div class="text-g-500 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          <span>类型：{{ chatTypeLabel }}</span>
          <span>用户：{{ detail?.nickname || detail?.userId || '-' }}</span>
          <span>模型：{{ detail?.modelName || detail?.model || '-' }}</span>
          <span>角色：{{ detail?.roleName || '-' }}</span>
          <span>Token：{{ detail?.totalTokens ?? 0 }}</span>
          <span>更新：{{ detail?.updateTime || '-' }}</span>
        </div>
        <div v-if="detail?.systemPrompt" class="text-g-600 mt-2 text-xs">
          <div class="mb-0.5 font-medium">系统提示词</div>
          <div class="max-h-24 overflow-auto whitespace-pre-wrap">{{ detail.systemPrompt }}</div>
        </div>
      </div>

      <!-- 消息时间线 -->
      <div class="min-h-0 flex-1 overflow-auto pr-1">
        <div v-if="messages.length === 0" class="py-10">
          <ElEmpty description="暂无聊天消息" />
        </div>
        <div
          v-for="message in messages"
          :key="message.id"
          class="mb-3 flex"
          :class="message.role === 'user' ? 'justify-end' : 'justify-start'"
        >
          <div
            class="max-w-[85%] rounded-lg px-3 py-2 text-sm"
            :class="message.role === 'user' ? 'bg-theme/15 whitespace-pre-wrap' : 'bg-active-color'"
          >
            <div class="text-g-500 mb-1 text-xs">
              {{ message.role === 'user' ? '用户' : '助手' }}
              <span v-if="message.createTime" class="ml-2">{{ message.createTime }}</span>
            </div>
            <div v-if="message.reasoning" class="text-g-500 mb-2 text-xs whitespace-pre-wrap">
              思考：{{ message.reasoning }}
            </div>
            <ChatMarkdown v-if="message.role === 'assistant'" :content="message.content || ''" />
            <div v-else>{{ message.content }}</div>
          </div>
        </div>
      </div>
    </div>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { fetchGetAiChatRecordAdminDetail, fetchGetAiChatMessageList } from '@/api/ai/ai-chat'
  import ChatMarkdown from '@/views/ai/chat/modules/chat-markdown.vue'
  import { useDict } from '@/utils'

  interface Props {
    visible: boolean
    dataId: string
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const chatTypeDict = useDict('aiChatType')

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const loading = ref(false)
  const detail = ref<Api.AiChatHistoryManage.AiChatRecordAdminDetail | null>(null)
  const messages = ref<Api.AiChat.AiChatMessageListItem[]>([])

  const chatTypeLabel = computed(
    () => chatTypeDict.getLabel(detail.value?.chatType) || detail.value?.chatType || '-'
  )

  watch(
    () => [props.visible, props.dataId],
    async ([visible, dataId]) => {
      if (!visible || !dataId) return
      loading.value = true
      try {
        const [recordDetail, messageList] = await Promise.all([
          fetchGetAiChatRecordAdminDetail(String(dataId)),
          fetchGetAiChatMessageList(String(dataId))
        ])
        detail.value = recordDetail
        messages.value = messageList || []
      } finally {
        loading.value = false
      }
    },
    { immediate: true }
  )
</script>
