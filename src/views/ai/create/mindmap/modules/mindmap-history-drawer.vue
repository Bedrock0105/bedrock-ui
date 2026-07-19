<template>
  <ElDrawer v-model="drawerVisible" title="生成记录" size="460px" destroy-on-close>
    <div v-loading="loading" class="flex h-full flex-col">
      <!-- 每条记录 = 一个分组；组内多轮续写会带历史大纲给模型 -->
      <p class="mb-3 shrink-0 text-xs text-g-500">每条记录为一组；同组续写会带上历史大纲</p>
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
   * 思维导图生成记录抽屉：列表来自 chatType=MINDMAP。
   * 选中后把组内全部 assistant 还原为版本列表回填主页面。
   */
  import { fetchDelAiChatRecordRemove, fetchGetAiChatMessageList } from '@/api/ai/ai-chat'
  import { fetchGetAiMindmapRecordList } from '@/api/ai/ai-mindmap'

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
        /** 组内全部导图版本，便于预览切换历史大纲 */
        versions: Api.AiMindmap.AiMindmapVersion[]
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
      list.value = await fetchGetAiMindmapRecordList()
    } finally {
      loading.value = false
    }
  }

  /**
   * 将聊天消息还原为「版本」列表：每个 assistant 对应一版导图，
   * 向前找最近的 user 作为该版提示词。
   */
  const buildVersions = (
    messages: Api.AiChat.AiChatMessageListItem[]
  ): Api.AiMindmap.AiMindmapVersion[] => {
    const versions: Api.AiMindmap.AiMindmapVersion[] = []
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i]
      if (msg.role !== 'assistant') continue
      let prompt: string | undefined
      for (let j = i - 1; j >= 0; j--) {
        if (messages[j].role === 'user') {
          prompt = messages[j].content || undefined
          break
        }
      }
      versions.push({
        prompt,
        markdown: msg.content || ''
      })
    }
    return versions
  }

  const handleSelect = async (item: Api.AiChat.AiChatRecordListItem) => {
    loading.value = true
    try {
      const messages = await fetchGetAiChatMessageList(item.id)
      emit('select', {
        recordId: item.id,
        modelId: item.modelId,
        versions: buildVersions(messages)
      })
      drawerVisible.value = false
    } finally {
      loading.value = false
    }
  }

  const handleRemove = async (item: Api.AiChat.AiChatRecordListItem) => {
    await ElMessageBox.confirm('确认删除该生成记录？删除后组内续写历史将无法查看。', '提示', {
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
