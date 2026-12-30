<!-- 全局 AI 客服浮窗：最近续聊 + 新对话 + 历史（可删） -->
<template>
  <div v-if="runtime?.enabled" class="ai-cs-widget" :class="{ 'is-open': panelOpen }">
    <transition name="el-fade-in">
      <div v-if="panelOpen" class="ai-cs-panel">
        <div class="ai-cs-header">
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-medium">{{ runtime.name || 'AI 客服' }}</div>
            <div class="truncate text-xs text-g-500">{{ runtime.remark || '有问题尽管问我' }}</div>
          </div>
          <div class="flex shrink-0 items-center gap-0.5">
            <ElTooltip content="新对话">
              <ElButton text circle @click="handleNewChat">
                <ArtSvgIcon icon="ri:add-line" class="text-base" />
              </ElButton>
            </ElTooltip>
            <ElTooltip content="历史对话">
              <ElButton
                text
                circle
                :type="historyOpen ? 'primary' : undefined"
                @click="toggleHistory"
              >
                <ArtSvgIcon icon="ri:history-line" class="text-base" />
              </ElButton>
            </ElTooltip>
            <!-- 当前会话可删，避免只能在历史里操作 -->
            <ElTooltip v-if="recordId" content="删除当前对话">
              <ElButton text circle @click="handleDeleteRecord(recordId)">
                <ArtSvgIcon icon="ri:delete-bin-line" class="text-base" />
              </ElButton>
            </ElTooltip>
            <ElButton text circle @click="panelOpen = false">
              <ArtSvgIcon icon="ri:close-line" class="text-base" />
            </ElButton>
          </div>
        </div>

        <div class="ai-cs-body">
          <div v-if="historyOpen" class="ai-cs-history">
            <div class="ai-cs-history-title">历史对话</div>
            <div
              v-for="item in historyList"
              :key="item.id"
              class="ai-cs-history-item"
              :class="{ active: item.id === recordId }"
              @click="selectHistory(item.id)"
            >
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm leading-5">{{ item.title || '未命名会话' }}</div>
                <div class="mt-0.5 text-xs text-g-500">{{ formatTime(item.updateTime) }}</div>
              </div>
              <ElTooltip content="删除">
                <button
                  type="button"
                  class="ai-cs-history-del"
                  aria-label="删除对话"
                  @click.stop="handleDeleteRecord(item.id)"
                >
                  <ArtSvgIcon icon="ri:delete-bin-line" class="text-sm" />
                </button>
              </ElTooltip>
            </div>
            <div v-if="historyList.length === 0" class="py-8 text-center text-xs text-g-500">
              暂无历史
            </div>
          </div>

          <div class="ai-cs-chat">
            <div ref="messageContainer" class="ai-cs-messages">
              <div v-if="messages.length === 0" class="ai-cs-empty">
                开始提问吧，我会结合知识库为你解答
              </div>
              <div
                v-for="(message, index) in messages"
                :key="index"
                class="ai-cs-msg"
                :class="message.role === 'user' ? 'is-user' : 'is-assistant'"
              >
                <ElAvatar
                  :size="30"
                  :src="message.role === 'user' ? userAvatar : csAvatar"
                  class="shrink-0"
                />
                <div class="ai-cs-bubble">
                  <span v-if="message.loading && !message.content" class="text-g-500">思考中…</span>
                  <span v-else class="whitespace-pre-wrap break-words">{{ message.content }}</span>
                </div>
              </div>
            </div>

            <div class="ai-cs-input">
              <ElInput
                v-model="inputText"
                type="textarea"
                :rows="1"
                :autosize="{ minRows: 1, maxRows: 4 }"
                resize="none"
                placeholder="输入问题，Enter 发送"
                @keydown.enter.exact.prevent="handleSend"
              />
              <ElButton
                type="primary"
                class="ai-cs-send"
                :loading="sending"
                :disabled="!inputText.trim()"
                @click="handleSend"
              >
                发送
              </ElButton>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <button type="button" class="ai-cs-fab" aria-label="打开 AI 客服" @click="togglePanel">
      <ElAvatar v-if="runtime.avatar" :size="52" :src="runtime.avatar" />
      <ArtSvgIcon v-else icon="ri:customer-service-2-fill" class="text-2xl text-white" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import {
    fetchGetAiCsConfigRuntime,
    fetchGetAiCsRecordList,
    fetchPostAiCsStream
  } from '@/api/ai/ai-cs-config'
  import { fetchDelAiChatRecordRemove, fetchGetAiChatMessageList } from '@/api/ai/ai-chat'
  import { useUserStore } from '@/store/modules/user'

  defineOptions({ name: 'ArtAiCsWidget' })

  const userStore = useUserStore()

  const runtime = ref<Api.AiCsConfigManage.AiCsConfigDetail | null>(null)
  const panelOpen = ref(false)
  const historyOpen = ref(false)
  const historyList = ref<Api.AiChat.AiChatRecordListItem[]>([])
  /** 空字符串表示新对话，与普通聊天一致 */
  const recordId = ref<string>('')
  const messages = ref<Api.AiChat.ChatMessageItem[]>([])
  const inputText = ref('')
  const sending = ref(false)
  const messageContainer = ref<HTMLElement>()
  let abortController: AbortController | null = null

  const userAvatar = computed(() => userStore.getUserInfo.avatar || '')
  const csAvatar = computed(() => runtime.value?.avatar || '')

  /** 历史时间展示：去掉 ISO 的 T，只保留到分钟 */
  const formatTime = (value?: string) => {
    if (!value) return ''
    return value.replace('T', ' ').slice(0, 16)
  }

  const scrollToBottom = async () => {
    await nextTick()
    const el = messageContainer.value
    if (el) el.scrollTop = el.scrollHeight
  }

  const loadRuntime = async () => {
    try {
      runtime.value = await fetchGetAiCsConfigRuntime()
    } catch {
      runtime.value = { enabled: false }
    }
  }

  const openWithLatest = async () => {
    historyOpen.value = false
    const list = (await fetchGetAiCsRecordList()) || []
    const latest = list[0]
    if (latest?.id) {
      recordId.value = latest.id
      await loadMessages(latest.id)
    } else {
      recordId.value = ''
      messages.value = []
    }
  }

  const loadMessages = async (id: string) => {
    const list = await fetchGetAiChatMessageList(id)
    messages.value = (list || [])
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => ({
        id: m.id,
        role: m.role as 'user' | 'assistant',
        content: m.content || '',
        loading: false
      }))
    await scrollToBottom()
  }

  const refreshHistory = async () => {
    if (!historyOpen.value) return
    historyList.value = (await fetchGetAiCsRecordList()) || []
  }

  const togglePanel = async () => {
    panelOpen.value = !panelOpen.value
    if (panelOpen.value) {
      await openWithLatest()
    } else {
      abortController?.abort()
    }
  }

  const handleNewChat = () => {
    abortController?.abort()
    recordId.value = ''
    messages.value = []
    historyOpen.value = false
    inputText.value = ''
  }

  const toggleHistory = async () => {
    historyOpen.value = !historyOpen.value
    if (historyOpen.value) {
      historyList.value = (await fetchGetAiCsRecordList()) || []
    }
  }

  const selectHistory = async (id: string) => {
    abortController?.abort()
    recordId.value = id
    await loadMessages(id)
  }

  /** 删除客服会话；删的是当前会话则回到空态 */
  const handleDeleteRecord = async (id: string) => {
    try {
      await ElMessageBox.confirm('确定删除该对话吗？删除后不可恢复。', '删除对话', {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消'
      })
    } catch {
      return
    }
    abortController?.abort()
    await fetchDelAiChatRecordRemove(id)
    ElMessage.success('已删除')
    if (recordId.value === id) {
      recordId.value = ''
      messages.value = []
      inputText.value = ''
    }
    await refreshHistory()
  }

  const handleSend = async () => {
    const content = inputText.value.trim()
    if (!content || sending.value) return

    sending.value = true
    inputText.value = ''
    messages.value.push({ id: `u-${Date.now()}`, role: 'user', content })
    messages.value.push({ id: `a-${Date.now()}`, role: 'assistant', content: '', loading: true })
    const assistantIndex = messages.value.length - 1
    await scrollToBottom()

    try {
      abortController = new AbortController()
      await fetchPostAiCsStream(
        { id: recordId.value || undefined, content },
        {
          signal: abortController.signal,
          onMessage: (data) => {
            const msg = messages.value[assistantIndex]
            if (!msg) return
            msg.loading = false
            msg.content += data.content || ''
            if (data.id && !recordId.value) {
              recordId.value = data.id
            }
            scrollToBottom()
          },
          onDone: () => {
            const msg = messages.value[assistantIndex]
            if (msg) msg.loading = false
          },
          onError: () => {
            const msg = messages.value[assistantIndex]
            if (msg) {
              msg.loading = false
              if (!msg.content) msg.content = '请求失败，请稍后重试'
            }
          }
        }
      )
    } catch {
      const msg = messages.value[assistantIndex]
      if (msg) {
        msg.loading = false
        if (!msg.content) msg.content = '请求失败，请稍后重试'
      }
    } finally {
      sending.value = false
      abortController = null
    }
  }

  onMounted(() => {
    loadRuntime()
  })
</script>

<style scoped lang="scss">
  .ai-cs-widget {
    position: fixed;
    right: 0;
    bottom: 250px;
    z-index: 3000;

    .ai-cs-fab {
      transform: translateX(50%);
      transition: transform 0.2s ease;
    }

    &:hover .ai-cs-fab,
    &:focus-within .ai-cs-fab,
    &.is-open .ai-cs-fab {
      transform: translateX(0);
    }

    &.is-open .ai-cs-panel {
      right: 28px;
    }
  }

  .ai-cs-fab {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 56px;
    cursor: pointer;
    background: linear-gradient(135deg, #006eff, #00e4e5);
    border: none;
    border-radius: 50%;
    box-shadow: 0 8px 24px rgb(0 110 255 / 35%);
  }

  .ai-cs-panel {
    position: absolute;
    right: 0;
    bottom: 76px;
    display: flex;
    flex-direction: column;
    width: min(460px, calc(100vw - 32px));
    height: min(680px, calc(100vh - 120px));
    overflow: hidden;
    background: var(--art-bg-color, #fff);
    border: 1px solid var(--art-border-color, #e5e7eb);
    border-radius: 18px;
    box-shadow: 0 18px 48px rgb(15 23 42 / 14%);
  }

  .ai-cs-header {
    display: flex;
    gap: 12px;
    align-items: center;
    padding: 14px 16px;
    border-bottom: 1px solid var(--art-border-color, #e5e7eb);
  }

  .ai-cs-body {
    display: flex;
    flex: 1;
    min-height: 0;
  }

  .ai-cs-history {
    width: 168px;
    padding: 12px 10px;
    overflow: auto;
    border-right: 1px solid var(--art-border-color, #e5e7eb);
    background: var(--art-gray-50, #f9fafb);
  }

  .ai-cs-history-title {
    margin-bottom: 10px;
    padding: 0 4px;
    font-size: 12px;
    font-weight: 600;
    color: var(--art-gray-600, #6b7280);
  }

  .ai-cs-history-item {
    display: flex;
    gap: 4px;
    align-items: flex-start;
    padding: 10px 8px;
    margin-bottom: 8px;
    cursor: pointer;
    border-radius: 10px;
    transition: background 0.15s ease;

    &:hover,
    &.active {
      background: rgb(0 110 255 / 10%);
    }

    &:hover .ai-cs-history-del {
      opacity: 1;
    }
  }

  .ai-cs-history-del {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    margin-top: 1px;
    color: var(--art-gray-500, #9ca3af);
    cursor: pointer;
    background: transparent;
    border: none;
    border-radius: 6px;
    opacity: 0.55;
    transition:
      color 0.15s ease,
      background 0.15s ease,
      opacity 0.15s ease;

    &:hover {
      color: var(--el-color-danger, #f56c6c);
      background: rgb(245 108 108 / 12%);
      opacity: 1;
    }
  }

  .ai-cs-chat {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }

  .ai-cs-messages {
    flex: 1;
    padding: 18px 16px;
    overflow-y: auto;
  }

  .ai-cs-empty {
    padding: 48px 12px;
    font-size: 13px;
    color: var(--art-gray-500, #9ca3af);
    text-align: center;
  }

  .ai-cs-msg {
    display: flex;
    gap: 10px;
    margin-bottom: 16px;

    &.is-user {
      flex-direction: row-reverse;

      .ai-cs-bubble {
        background: rgb(0 110 255 / 12%);
      }
    }
  }

  .ai-cs-bubble {
    max-width: 78%;
    padding: 10px 12px;
    font-size: 13px;
    line-height: 1.6;
    background: var(--art-gray-100, #f3f4f6);
    border-radius: 12px;
  }

  .ai-cs-input {
    display: flex;
    gap: 10px;
    align-items: flex-end;
    padding: 12px 14px 14px;
    border-top: 1px solid var(--art-border-color, #e5e7eb);
  }

  .ai-cs-send {
    flex-shrink: 0;
  }
</style>
