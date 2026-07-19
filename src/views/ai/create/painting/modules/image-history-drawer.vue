<template>
  <ElDrawer v-model="drawerVisible" title="生成记录" size="460px" destroy-on-close>
    <div v-loading="loading" class="flex h-full flex-col">
      <p class="mb-3 shrink-0 text-xs text-g-500">每条记录为一组归档，组内多次生成互不影响</p>
      <ElEmpty v-if="!loading && list.length === 0" description="暂无生成记录" />
      <ElScrollbar v-else class="flex-1">
        <div
          v-for="item in list"
          :key="item.id"
          class="mb-2 flex cursor-pointer gap-3 rounded-lg border border-g-300 p-2 transition-colors hover:bg-active-color/30"
          @click="handleSelect(item)"
        >
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-medium">{{ item.title || '未命名' }}</div>
            <div class="mt-1 truncate text-xs text-g-500">
              {{ item.modelName || '未设置模型' }}
            </div>
            <div class="mt-1 text-xs text-g-400">{{ item.updateTime || '-' }}</div>
          </div>
          <ElButton
            type="danger"
            link
            size="small"
            class="self-start"
            @click.stop="handleRemove(item)"
          >
            删除
          </ElButton>
        </div>
      </ElScrollbar>
    </div>
  </ElDrawer>
</template>

<script setup lang="ts">
  /**
   * 绘画生成记录抽屉：列表来自 chatType=IMAGE。
   * assistant 消息 content 为 JSON（images + params），解析后回填多轮预览。
   */
  import { fetchDelAiChatRecordRemove, fetchGetAiChatMessageList } from '@/api/ai/ai-chat'
  import { fetchGetAiImageRecordList } from '@/api/ai/ai-image'

  interface Props {
    visible: boolean
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (
      e: 'select',
      payload: {
        recordId: string
        modelId: string
        rounds: Api.AiPainting.AiImageRound[]
      }
    ): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const drawerVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const loading = ref(false)
  const list = ref<Api.AiChat.AiChatRecordListItem[]>([])

  const loadList = async () => {
    loading.value = true
    try {
      list.value = await fetchGetAiImageRecordList()
    } finally {
      loading.value = false
    }
  }

  /** 解析 assistant 存的 JSON 载荷；非 JSON 则返回 null */
  const parseAssistantPayload = (content?: string): Api.AiPainting.AiImageMessagePayload | null => {
    if (!content) return null
    try {
      return JSON.parse(content) as Api.AiPainting.AiImageMessagePayload
    } catch {
      return null
    }
  }

  /** 将消息列表解析为按时间顺序的生成轮次 */
  const buildRounds = (
    messages: Api.AiChat.AiChatMessageListItem[]
  ): Api.AiPainting.AiImageRound[] => {
    const rounds: Api.AiPainting.AiImageRound[] = []
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i]
      if (msg.role !== 'assistant') continue
      const payload = parseAssistantPayload(msg.content)
      let content = payload?.params?.content
      // 优先用相邻 user 消息作为该轮提示词展示
      for (let j = i - 1; j >= 0; j--) {
        if (messages[j].role === 'user') {
          content = messages[j].content || content
          break
        }
      }
      rounds.push({
        content,
        params: payload?.params,
        images: payload?.images || []
      })
    }
    return rounds
  }

  const handleSelect = async (item: Api.AiChat.AiChatRecordListItem) => {
    loading.value = true
    try {
      const messages = await fetchGetAiChatMessageList(item.id)
      const rounds = buildRounds(messages)
      emit('select', {
        recordId: item.id,
        modelId: item.modelId,
        rounds
      })
      drawerVisible.value = false
    } finally {
      loading.value = false
    }
  }

  const handleRemove = async (item: Api.AiChat.AiChatRecordListItem) => {
    await ElMessageBox.confirm('确认删除该生成记录？删除后组内全部尝试将无法查看。', '提示', {
      type: 'warning'
    })
    await fetchDelAiChatRecordRemove(item.id)
    ElMessage.success('删除成功')
    await loadList()
  }

  watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        loadList()
      }
    }
  )
</script>
