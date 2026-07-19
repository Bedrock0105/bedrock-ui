<!-- AI 聊天 -->
<template>
  <div class="page-content flex !p-0 max-md:flex-col" :style="{ height: containerMinHeight }">
    <!-- 左侧会话列表 -->
    <div
      class="box-border w-64 shrink-0 h-full p-3 border-r border-g-300 max-md:w-full max-md:h-42 max-md:border-r-0"
    >
      <div class="sidebar-actions mb-2 flex flex-col gap-2">
        <ElButton type="primary" size="small" @click="handleNewChat">新对话</ElButton>
        <ElButton plain size="small" @click="roleDialogVisible = true">选择角色</ElButton>
      </div>
      <ElInput
        v-model="sessionKeyword"
        placeholder="搜索会话"
        prefix-icon="Search"
        clearable
        size="small"
        class="mb-2"
      />
      <ElScrollbar class="h-[calc(100%-108px)]">
        <div
          v-for="item in filteredSessions"
          :key="item.id"
          class="group flex-c p-2 mb-1 rounded-lg c-p tad-200 hover:bg-active-color/30"
          :class="{ 'bg-active-color': currentSessionId === item.id }"
          @click="handleSelectSession(item.id)"
        >
          <ElAvatar :size="32" :src="item.roleAvatar">{{
            displaySessionTitle(item).charAt(0)
          }}</ElAvatar>
          <div class="flex-1 min-w-0 ml-2">
            <div class="flex-cb gap-1">
              <span class="text-sm font-medium truncate">{{ displaySessionTitle(item) }}</span>
              <ElTag v-if="item.isTop === 1" size="small" type="warning">置顶</ElTag>
            </div>
            <div class="text-xs text-g-500 truncate">{{ item.modelName || '未设置模型' }}</div>
          </div>
          <ElDropdown trigger="click" @click.stop>
            <ArtSvgIcon
              icon="ri:more-2-fill"
              class="shrink-0 p-09 text-xl opacity-0 group-hover:opacity-100 text-g-500"
            />
            <template #dropdown>
              <ElDropdownMenu>
                <ElDropdownItem @click="handleTopSession(item)">
                  {{ item.isTop === 1 ? '取消置顶' : '置顶' }}
                </ElDropdownItem>
                <ElDropdownItem @click="handleEditSession(item.id)">修改</ElDropdownItem>
                <ElDropdownItem divided @click="handleDeleteSession(item.id)">删除</ElDropdownItem>
              </ElDropdownMenu>
            </template>
          </ElDropdown>
        </div>
        <ElEmpty v-if="filteredSessions.length === 0" description="暂无会话" />
      </ElScrollbar>
    </div>

    <!-- 右侧聊天区域 -->
    <div class="box-border flex flex-col flex-1 h-full max-md:h-[calc(70%-30px)]">
      <div class="flex-cb px-4 pt-4 pb-3 border-b border-g-300">
        <div class="text-base font-medium truncate">{{ currentTitle }}</div>
        <div class="flex items-center gap-2 shrink-0">
          <ElSelect
            v-model="selectedModelId"
            placeholder="选择模型"
            filterable
            remote
            reserve-keyword
            fit-input-width
            :remote-method="handleModelSearch"
            :loading="modelLoading"
            class="chat-model-select"
            popper-class="chat-model-dropdown"
            size="small"
          >
            <ElOption
              v-for="item in modelOptions"
              :key="item.id"
              :label="item.modelName"
              :value="item.id"
            >
              <div class="chat-model-option">
                <div class="chat-model-option__row">
                  <span class="chat-model-option__name">{{ item.modelName }}</span>
                  <span class="chat-model-option__model">{{ item.model }}</span>
                </div>
                <ElTag
                  v-if="item.isDefault === 1"
                  size="small"
                  type="success"
                  effect="light"
                  class="chat-model-option__tag"
                >
                  默认
                </ElTag>
              </div>
            </ElOption>
          </ElSelect>
          <ElTooltip content="会话设置">
            <ArtIconButton
              icon="ri:settings-3-line"
              circle
              class="size-10 text-g-600"
              :disabled="!currentSession"
              @click="openSessionEdit"
            />
          </ElTooltip>
          <ElTooltip content="知识库设置">
            <ArtIconButton
              icon="ri:book-2-line"
              circle
              class="size-10 text-g-600"
              :disabled="!currentSession"
              @click="openKnowledgeSelect"
            />
          </ElTooltip>
        </div>
      </div>

      <!-- 消息区域 -->
      <div ref="messageContainerRef" class="flex-1 py-6 px-4 overflow-y-auto">
        <div
          v-for="message in messages"
          :key="message.id"
          class="flex gap-3 items-start w-full mb-6"
          :class="message.role === 'user' ? 'flex-row-reverse' : 'flex-row'"
        >
          <ElAvatar :size="32" :src="message.avatar" class="flex-shrink-0">
            {{ message.sender?.charAt(0) }}
          </ElAvatar>
          <div
            class="flex flex-col max-w-[75%]"
            :class="message.role === 'user' ? 'items-end' : 'items-start'"
          >
            <div class="mb-1 text-xs text-g-500">{{ message.sender }} · {{ message.time }}</div>
            <!--
              流式消息三种展示状态：
              1. loading && 无内容 → 等待首包，显示「思考中」
              2. loading && 有内容 → 逐字输出中，末尾闪烁光标
              3. !loading          → 流结束，展示完整内容
            -->
            <div
              class="py-2.5 px-3.5 text-sm leading-relaxed rounded-lg"
              :class="[
                message.role === 'user' ? '!bg-theme/15 whitespace-pre-wrap' : '!bg-active-color'
              ]"
            >
              <span v-if="message.loading && !message.content" class="inline-flex gap-1">
                <span class="animate-pulse">思考中</span>
              </span>
              <template v-else>
                <!-- 用户消息：纯文本；AI 消息：Markdown 渲染 -->
                <ChatMarkdown v-if="message.role === 'assistant'" :content="message.content" />
                <span v-else>{{ message.content }}</span>
                <!-- 流式输出中的光标指示器 -->
                <span
                  v-if="message.loading"
                  class="inline-block w-0.5 h-4 ml-0.5 align-middle bg-current animate-pulse"
                />
              </template>
            </div>
            <ChatMessageExtras
              v-if="message.role === 'user'"
              :attachments="message.attachments"
              align-end
            />
          </div>
        </div>
        <ElEmpty v-if="messages.length === 0" description="开始你的第一条消息吧" />
      </div>

      <!-- 输入区域 -->
      <div class="p-4">
        <div class="relative rounded-2xl border border-g-300 bg-g-100/20 p-3 pb-12">
          <!-- 待发送附件预览 -->
          <div v-if="pendingAttachments.length" class="mb-2 flex flex-wrap gap-2">
            <div
              v-for="item in pendingAttachments"
              :key="item.uid"
              class="group relative flex items-center gap-2 rounded-lg border border-g-300 bg-g-100/40 px-2 py-1.5"
            >
              <img
                v-if="item.previewUrl"
                :src="item.previewUrl"
                :alt="item.fileName"
                class="size-10 rounded object-cover"
              />
              <ArtSvgIcon
                v-else
                :icon="pendingFileIcon(item.fileName)"
                class="text-lg text-theme"
              />
              <div class="min-w-0 max-w-[140px]">
                <div class="truncate text-xs">{{ item.fileName }}</div>
                <div class="text-[10px] text-g-500">
                  <span v-if="item.status === 'uploading'">上传中…</span>
                  <span v-else-if="item.status === 'error'" class="text-danger">失败</span>
                  <span v-else>已就绪</span>
                </div>
              </div>
              <ElButton
                link
                type="danger"
                size="small"
                class="!ml-0 shrink-0"
                :disabled="sending"
                @click="removePendingAttachment(item.uid)"
              >
                <ArtSvgIcon icon="ri:close-line" class="text-base" />
              </ElButton>
            </div>
          </div>
          <ElInput
            v-model="messageText"
            type="textarea"
            :rows="4"
            resize="none"
            placeholder="输入消息提问，Enter 发送，Shift + Enter 换行；可粘贴或上传附件"
            :disabled="sending || !selectedModelId"
            class="chat-input"
            @keydown.enter="handleEnterSend"
            @paste="handlePaste"
          />
          <input
            ref="fileInputRef"
            type="file"
            class="hidden"
            :accept="ACCEPT_TYPES"
            multiple
            @change="handleFileInputChange"
          />
          <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <ElTooltip content="上传附件">
              <ArtIconButton
                icon="ri:attachment-2"
                circle
                class="size-9 text-g-600"
                :disabled="sending || !selectedModelId"
                @click="triggerFileSelect"
              />
            </ElTooltip>
            <ElButton
              type="primary"
              circle
              :loading="sending"
              :disabled="!messageText.trim() || !selectedModelId"
              class="!size-9 min-h-9 p-0"
              @click="handleSend"
            >
              <ArtSvgIcon v-if="!sending" icon="ri:arrow-up-line" class="text-lg" />
            </ElButton>
          </div>
        </div>
      </div>
    </div>

    <SessionEditDialog
      v-model:visible="sessionEditVisible"
      :data="currentSession"
      @submit="handleSessionEdited"
    />
    <RoleSelectDialog v-model:visible="roleDialogVisible" @submit="handleRoleCreated" />
    <KnowledgeSelectDialog
      v-model:visible="knowledgeSelectVisible"
      v-model:model-value="knowledgeItems"
      @confirm="handleKnowledgeConfirm"
    />
  </div>
</template>

<script setup lang="ts">
  import {
    fetchDelAiChatRecordRemove,
    fetchGetAiChatMessageList,
    fetchGetAiChatRecordDetail,
    fetchGetAiChatRecordList,
    fetchPostAiChatStream,
    fetchPutAiChatRecordEdit,
    fetchPutAiChatRecordTop
  } from '@/api/ai/ai-chat'
  import { fetchGetAiModelSelectList } from '@/api/ai/ai-model'
  import { fetchGetAiKnowledgeSelectList } from '@/api/ai/ai-knowledge'
  import { fetchPostUploadData } from '@/api/resource/oss'
  import { useAutoLayoutHeight } from '@/hooks/core/useLayoutHeight'
  import { useUserStore } from '@/store/modules/user'
  import SessionEditDialog from './modules/session-edit-dialog.vue'
  import RoleSelectDialog from './modules/role-select-dialog.vue'
  import ChatMarkdown from './modules/chat-markdown.vue'
  import ChatMessageExtras from './modules/chat-message-extras.vue'
  import KnowledgeSelectDialog from '@/views/ai/knowledge/modules/knowledge-select-dialog.vue'
  import {
    parseKnowledgeConfig,
    applyKnowledgeConfig
  } from '@/views/ai/knowledge/utils/knowledge-config'

  defineOptions({ name: 'AiChat' })

  /** 聊天场景仅使用对话类型模型 */
  const CHAT_MODEL_TYPE = 'CHAT'
  const MAX_ATTACHMENTS = 5
  const MAX_FILE_SIZE = 20 * 1024 * 1024
  const ACCEPT_TYPES =
    '.png,.jpg,.jpeg,.gif,.webp,.bmp,.pdf,.txt,.md,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.html,.htm'
  const IMAGE_EXT = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'])

  type PendingAttachment = {
    uid: string
    fileName: string
    url?: string
    status: 'uploading' | 'success' | 'error'
    previewUrl?: string
  }

  const { containerMinHeight } = useAutoLayoutHeight()
  const userStore = useUserStore()

  type SessionItem = Api.AiChat.AiChatRecordListItem
  type MessageItem = Api.AiChat.ChatMessageItem

  /** 左侧会话列表数据 */
  const sessionList = ref<SessionItem[]>([])
  /** 顶部模型下拉选项 */
  const modelOptions = ref<Api.AiModelManage.AiModelListItem[]>([])
  /** 模型下拉远程搜索 loading 状态 */
  const modelLoading = ref(false)
  /** 当前选中的会话 id，空字符串表示新对话 */
  const currentSessionId = ref<string>('')
  /** 当前会话详情（含标题、系统提示词、温度等配置） */
  const currentSession = ref<Api.AiChat.AiChatRecordDetail | null>(null)
  /** 当前选中的模型 id，发送消息时使用 */
  const selectedModelId = ref('')
  /** 左侧会话列表搜索关键词 */
  const sessionKeyword = ref('')
  /** 底部输入框内容 */
  const messageText = ref('')
  /** 右侧聊天区消息列表（用户 + AI） */
  const messages = ref<MessageItem[]>([])
  /** 是否正在发送/接收流式回复 */
  const sending = ref(false)
  /** 会话设置弹窗显隐 */
  const sessionEditVisible = ref(false)
  /** 选择角色弹窗显隐 */
  const roleDialogVisible = ref(false)
  /** 知识库选择弹窗显隐 */
  const knowledgeSelectVisible = ref(false)
  /** 当前会话已选知识库配置 */
  const knowledgeItems = ref<Api.AiKnowledgeManage.AiKnowledgeConfigItem[]>([])
  /** 消息区域 DOM，用于滚动到底部 */
  const messageContainerRef = ref<HTMLElement | null>(null)
  /** 隐藏的文件选择 input */
  const fileInputRef = ref<HTMLInputElement | null>(null)
  /** 待发送附件 */
  const pendingAttachments = ref<PendingAttachment[]>([])
  /** 流式请求中止控制器，用于取消进行中的 SSE 连接 */
  const abortController = ref<AbortController | null>(null)

  /** 当前会话标题 */
  const currentTitle = computed(() => currentSession.value?.title || '新对话')

  /** 过滤后的会话列表 */
  const filteredSessions = computed(() => {
    const key = sessionKeyword.value.trim().toLowerCase()
    if (!key) return sessionList.value
    return sessionList.value.filter((item) => displaySessionTitle(item).toLowerCase().includes(key))
  })

  /** 展示会话标题 */
  const displaySessionTitle = (item: SessionItem) => item.title || item.roleName || '新对话'

  /** 解析可用模型 id：优先传入 id → 默认模型 → 排序后第一个 */
  const resolveModelId = (modelId?: string) => {
    if (modelId && modelOptions.value.some((item) => item.id === modelId)) {
      return modelId
    }
    const defaultModel = modelOptions.value.find((item) => item.isDefault === 1)
    if (defaultModel) return defaultModel.id
    return modelOptions.value[0]?.id || ''
  }

  /** 当前选中的模型（依赖 selectedModelId / modelOptions 自动更新） */
  const selectedModel = computed(() =>
    modelOptions.value.find((item) => item.id === selectedModelId.value)
  )

  /** 格式化消息时间 */
  const formatMessageTime = (time?: string) => {
    if (!time) return ''
    return new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  /** 将后端历史消息转为本地展示结构 */
  const mapHistoryMessage = (item: Api.AiChat.AiChatMessageListItem): MessageItem => {
    const isUser = item.role === 'user'
    const assistantAvatar = selectedModel.value?.modelAvatar
    const assistantName = selectedModel.value?.modelName || '助手'
    return {
      id: item.id,
      role: isUser ? 'user' : 'assistant',
      content: item.content || '',
      avatar: isUser ? userStore.getUserInfo.avatar : assistantAvatar,
      sender: isUser ? userStore.getUserInfo.nickname || '我' : assistantName,
      time: formatMessageTime(item.createTime),
      attachments: item.attachments?.length ? item.attachments : undefined
    }
  }

  const isImageFileName = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase() || ''
    return IMAGE_EXT.has(ext)
  }

  const pendingFileIcon = (fileName: string) => {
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

  const clearPendingAttachments = () => {
    pendingAttachments.value.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
    })
    pendingAttachments.value = []
  }

  const removePendingAttachment = (uid: string) => {
    const index = pendingAttachments.value.findIndex((item) => item.uid === uid)
    if (index < 0) return
    const [removed] = pendingAttachments.value.splice(index, 1)
    if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl)
  }

  const triggerFileSelect = () => {
    fileInputRef.value?.click()
  }

  const handleFileInputChange = (event: Event) => {
    const input = event.target as HTMLInputElement
    const files = input.files ? Array.from(input.files) : []
    input.value = ''
    if (files.length) uploadFiles(files)
  }

  /** 粘贴剪贴板中的文件（纯文本不拦截） */
  const handlePaste = (event: ClipboardEvent | Event) => {
    const clipboardEvent = event as ClipboardEvent
    const files = clipboardEvent.clipboardData?.files
    if (!files?.length) return
    clipboardEvent.preventDefault()
    uploadFiles(Array.from(files))
  }

  /** 校验并上传文件到 OSS */
  const uploadFiles = async (files: File[]) => {
    const remain = MAX_ATTACHMENTS - pendingAttachments.value.length
    if (remain <= 0) {
      ElMessage.warning(`最多上传 ${MAX_ATTACHMENTS} 个附件`)
      return
    }
    const toUpload = files.slice(0, remain)
    if (files.length > remain) {
      ElMessage.warning(`最多上传 ${MAX_ATTACHMENTS} 个附件，已忽略多余文件`)
    }
    for (const file of toUpload) {
      if (file.size > MAX_FILE_SIZE) {
        ElMessage.error(`文件 ${file.name} 超过 20MB 限制`)
        continue
      }
      const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      const previewUrl = isImageFileName(file.name) ? URL.createObjectURL(file) : undefined
      pendingAttachments.value.push({
        uid,
        fileName: file.name,
        status: 'uploading',
        previewUrl
      })
      try {
        const formData = new FormData()
        formData.append('file', file, file.name)
        const res = await fetchPostUploadData(formData, {})
        const target = pendingAttachments.value.find((item) => item.uid === uid)
        if (target) {
          target.url = res.url
          target.fileName = res.originalName || file.name
          target.status = 'success'
        }
      } catch (error) {
        const target = pendingAttachments.value.find((item) => item.uid === uid)
        if (target) target.status = 'error'
        console.error(error)
        ElMessage.error(`上传失败：${file.name}`)
      }
    }
  }

  /** 滚动到底部（nextTick + rAF 确保 DOM 布局完成后再滚动） */
  const scrollToBottom = () => {
    const scroll = () => {
      const el = messageContainerRef.value
      if (!el) return
      el.scrollTop = el.scrollHeight
    }
    nextTick(() => {
      scroll()
      requestAnimationFrame(scroll)
    })
  }

  /** 页面从缓存激活时恢复滚动位置（KeepAlive 切回后 scrollTop 会重置为 0） */
  const restoreScrollOnActivate = () => {
    if (messages.value.length === 0) return
    scrollToBottom()
    // Markdown / 代码高亮异步渲染后高度可能变化，补一次滚动
    setTimeout(scrollToBottom, 50)
  }

  /** 加载对话模型列表 */
  const loadModelOptions = async (modelName?: string) => {
    modelLoading.value = true
    try {
      modelOptions.value = await fetchGetAiModelSelectList({
        status: 1,
        modelType: CHAT_MODEL_TYPE,
        modelName: modelName || undefined
      })
    } finally {
      modelLoading.value = false
    }
  }

  /** 远程搜索模型（remote 模式下展开下拉时会自动触发，无需再绑 visible-change） */
  const handleModelSearch = (query: string) => {
    loadModelOptions(query.trim())
  }

  /** 加载会话列表 */
  const loadSessionList = async () => {
    sessionList.value = await fetchGetAiChatRecordList()
  }

  /** 加载会话详情及历史消息 */
  const loadSessionDetail = async (id: string) => {
    const [detail, historyList, knowledgeList] = await Promise.all([
      fetchGetAiChatRecordDetail(id),
      fetchGetAiChatMessageList(id),
      fetchGetAiKnowledgeSelectList()
    ])
    const knowledgeMetaMap = new Map(knowledgeList.map((item) => [item.id, item]))
    knowledgeItems.value = parseKnowledgeConfig(detail.chatOptions, knowledgeMetaMap)
    currentSession.value = detail
    currentSessionId.value = detail.id
    selectedModelId.value = resolveModelId(detail.modelId)
    messages.value = historyList.map(mapHistoryMessage)
    scrollToBottom()
  }

  /** 选择会话 */
  const handleSelectSession = async (id: string) => {
    if (currentSessionId.value === id) return
    await loadSessionDetail(id)
  }

  /** 新建对话 */
  const handleNewChat = () => {
    currentSessionId.value = ''
    currentSession.value = null
    messages.value = []
    knowledgeItems.value = []
    clearPendingAttachments()
    selectedModelId.value = resolveModelId()
  }

  /** 打开知识库选择弹窗 */
  const openKnowledgeSelect = () => {
    if (!currentSession.value) return
    knowledgeSelectVisible.value = true
  }

  /** 确认知识库配置并保存到当前会话 */
  const handleKnowledgeConfirm = async (items: Api.AiKnowledgeManage.AiKnowledgeConfigItem[]) => {
    if (!currentSession.value) return
    await fetchPutAiChatRecordEdit({
      id: currentSession.value.id,
      chatOptions: applyKnowledgeConfig(currentSession.value.chatOptions, items)
    })
    ElMessage.success('知识库配置已保存')
    currentSession.value = await fetchGetAiChatRecordDetail(currentSession.value.id)
    knowledgeItems.value = items
  }

  /** 选择角色创建会话 */
  const handleRoleCreated = async (detail: Api.AiChat.AiChatRecordDetail) => {
    await loadSessionList()
    await loadSessionDetail(detail.id)
  }

  /** 打开会话编辑 */
  const openSessionEdit = () => {
    if (!currentSession.value) return
    sessionEditVisible.value = true
  }

  /** 编辑指定会话 */
  const handleEditSession = async (id: string) => {
    await loadSessionDetail(id)
    sessionEditVisible.value = true
  }

  /** 会话编辑完成 */
  const handleSessionEdited = async () => {
    await loadSessionList()
    if (currentSessionId.value) {
      await loadSessionDetail(currentSessionId.value)
    }
  }

  /** 置顶/取消置顶 */
  const handleTopSession = async (item: SessionItem) => {
    await fetchPutAiChatRecordTop({ id: item.id, isTop: item.isTop === 1 ? 0 : 1 })
    await loadSessionList()
  }

  /** 删除会话 */
  const handleDeleteSession = async (id: string) => {
    await ElMessageBox.confirm('确定删除该会话吗？', '提示', { type: 'warning' })
    await fetchDelAiChatRecordRemove(id)
    ElMessage.success('删除成功')
    if (currentSessionId.value === id) {
      handleNewChat()
    }
    await loadSessionList()
  }

  /** Enter 发送，Shift+Enter 换行 */
  const handleEnterSend = (event: KeyboardEvent | Event) => {
    const keyboardEvent = event as KeyboardEvent
    if (keyboardEvent.shiftKey) return
    keyboardEvent.preventDefault()
    handleSend()
  }

  /**
   * 发送消息（SSE 流式）
   *
   * 流程：追加用户消息 → 占位 AI 消息 → 发起流式请求 → 逐块追加内容 → 结束后刷新会话
   *
   * 注意：必须通过 messages.value[index] 更新 AI 消息，不能直接持有 push 前的对象引用。
   * push 后数组内是响应式代理，改本地普通对象不会触发视图更新。
   */
  const handleSend = async () => {
    const content = messageText.value.trim()
    if (!content || !selectedModelId.value || sending.value) return
    if (pendingAttachments.value.some((item) => item.status === 'uploading')) {
      ElMessage.warning('附件仍在上传中，请稍候')
      return
    }

    const successAttachments = pendingAttachments.value
      .filter((item) => item.status === 'success' && item.url)
      .map((item) => ({ fileName: item.fileName, url: item.url! }))

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const userAvatar = userStore.getUserInfo.avatar
    const assistantAvatar = selectedModel.value?.modelAvatar
    const assistantName = selectedModel.value?.modelName || '助手'

    // 1. 立即展示用户消息（含本轮附件）
    messages.value.push({
      id: `${Date.now()}-user`,
      role: 'user',
      content,
      avatar: userAvatar,
      sender: userStore.getUserInfo.nickname || '我',
      time: now,
      attachments: successAttachments.length ? successAttachments : undefined
    })

    // 2. 追加占位 AI 消息（loading=true，等待首包）
    messages.value.push({
      id: `${Date.now()}-assistant`,
      role: 'assistant',
      content: '',
      avatar: assistantAvatar,
      sender: assistantName,
      time: now,
      loading: true
    })
    // 记录索引，后续通过数组下标更新，保证 Vue 响应式生效
    const assistantIndex = messages.value.length - 1
    messageText.value = ''
    clearPendingAttachments()
    scrollToBottom()

    sending.value = true
    // 标记是否为新会话，用于流结束后按需刷新左侧列表
    const isNewSession = !currentSessionId.value
    // 取消上一次未完成的流式请求，避免并发写入同一条消息
    abortController.value?.abort()
    abortController.value = new AbortController()

    try {
      await fetchPostAiChatStream(
        {
          id: currentSessionId.value || undefined,
          modelId: selectedModelId.value,
          content,
          attachments: successAttachments.length ? successAttachments : undefined
        },
        {
          signal: abortController.value.signal,
          /** 每收到一块 SSE 数据时触发，追加到 AI 消息内容 */
          onMessage: (data) => {
            const msg = messages.value[assistantIndex]
            if (!msg) return
            msg.content += data.content || ''
            // 新会话首包会返回 id，用于后续消息关联同一会话
            if (data.id && !currentSessionId.value) {
              currentSessionId.value = data.id
            }
            scrollToBottom()
          },
          /** 流结束：关闭 loading；仅新会话首次发送后刷新左侧列表 */
          onDone: async () => {
            const msg = messages.value[assistantIndex]
            if (msg) msg.loading = false
            if (!isNewSession || !currentSessionId.value) return
            await loadSessionList()
            currentSession.value = await fetchGetAiChatRecordDetail(currentSessionId.value)
            selectedModelId.value = resolveModelId(currentSession.value.modelId)
          }
        }
      )
    } catch (error) {
      const msg = messages.value[assistantIndex]
      if (msg) {
        msg.loading = false
        if (!msg.content) {
          msg.content = '请求失败，请稍后重试'
        }
      }
      console.error(error)
    } finally {
      sending.value = false
    }
  }

  onMounted(async () => {
    await loadModelOptions()
    await loadSessionList()
    selectedModelId.value = resolveModelId()
    if (sessionList.value.length > 0) {
      await loadSessionDetail(sessionList.value[0].id)
    }
  })

  onActivated(() => {
    restoreScrollOnActivate()
  })

  /** 布局高度变化时（如切回页面后 header 重新测量）保持消息区在底部 */
  watch(containerMinHeight, () => {
    if (messages.value.length > 0) {
      scrollToBottom()
    }
  })

  onBeforeUnmount(() => {
    abortController.value?.abort()
    clearPendingAttachments()
  })
</script>

<style scoped>
  .sidebar-actions :deep(.el-button) {
    width: 100%;
    margin-left: 0;
  }

  .chat-model-select {
    width: 260px;
  }

  .chat-model-select :deep(.el-select) {
    width: 100%;
  }

  .chat-model-select :deep(.el-select__wrapper) {
    min-height: 40px;
    height: 40px;
    box-sizing: border-box;
  }

  .chat-model-select :deep(.el-select__selection) {
    height: 100%;
    align-items: center;
  }

  .chat-model-option__row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
  }

  .chat-model-option__name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
    line-height: 18px;
  }

  .chat-model-option__model {
    flex-shrink: 0;
    max-width: 46%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 10px;
    line-height: 18px;
    color: var(--el-text-color-secondary);
    text-align: right;
  }

  .chat-model-option__tag {
    margin-top: 4px;
  }

  .chat-input :deep(.el-textarea__inner) {
    border: none;
    box-shadow: none;
    padding: 0;
    background: transparent;
  }
</style>

<style>
  /* 下拉层 teleport 到 body，需非 scoped 样式 */
  .chat-model-dropdown .el-select-dropdown__item {
    height: auto;
    min-height: 36px;
    line-height: 1.4;
    padding: 8px 12px;
  }

  .chat-model-dropdown .el-select-dropdown__item.is-selected {
    font-weight: 500;
  }
</style>
