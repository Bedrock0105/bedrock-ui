<!-- AI 思维导图工作台：同组续写带 HistoryAdvisor，预览可切换历史版本 -->
<template>
  <div class="page-content flex !p-0 max-md:flex-col" :style="{ height: containerMinHeight }">
    <div
      class="box-border flex w-[420px] shrink-0 flex-col border-r border-g-300 max-md:w-full max-md:border-r-0 max-md:border-b"
    >
      <div class="flex-cb gap-2 border-b border-g-300 px-4 py-3">
        <div class="min-w-0 shrink-0">
          <div class="whitespace-nowrap text-base font-medium">
            {{ currentRecordId ? '当前分组' : '新分组' }}
          </div>
          <div class="mt-0.5 text-xs text-g-500">同组续写带历史；与聊天会话分开</div>
        </div>
        <ElSelect
          v-model="selectedModelId"
          placeholder="选择对话模型"
          filterable
          remote
          reserve-keyword
          fit-input-width
          :remote-method="handleModelSearch"
          :loading="modelLoading"
          class="min-w-0 flex-1"
          size="small"
        >
          <ElOption
            v-for="item in modelOptions"
            :key="item.id"
            :label="item.modelName"
            :value="item.id"
          />
        </ElSelect>
      </div>

      <ElScrollbar class="flex-1 px-4 py-3">
        <div class="mb-2 text-sm font-medium">提示词</div>
        <ElInput
          v-model="prompt"
          type="textarea"
          :rows="12"
          maxlength="4000"
          show-word-limit
          placeholder="描述主题，或继续说「把第二分支拆细」进行同组修改"
        />
      </ElScrollbar>

      <div class="flex flex-wrap gap-2 border-t border-g-300 px-4 py-3">
        <ElButton @click="handleNewGroup">新建分组</ElButton>
        <ElButton @click="historyVisible = true">记录</ElButton>
        <ElButton v-if="generating" @click="handleStop">停止</ElButton>
        <ElButton
          type="primary"
          class="flex-1"
          :loading="generating"
          :disabled="generating"
          @click="handleGenerate"
        >
          生成导图
        </ElButton>
      </div>
    </div>

    <div class="box-border min-w-0 flex-1 p-4">
      <MarkmapPreview
        v-model:active-index="activeVersionIndex"
        :loading="generating"
        :versions="versions"
      />
    </div>

    <MindmapHistoryDrawer v-model:visible="historyVisible" @select="handleHistorySelect" />
  </div>
</template>

<script setup lang="ts">
  /**
   * AI 思维导图页
   * - chatType=MINDMAP，与聊天会话隔离
   * - 同组续写带 HistoryAdvisor，可说「把第二分支拆细」
   * - 流式 Markdown 大纲经 Markmap 实时渲染
   */
  import { fetchPostAiGenerateMindmapStream } from '@/api/ai/ai-mindmap'
  import { fetchGetAiModelSelectList } from '@/api/ai/ai-model'
  import { useAutoLayoutHeight } from '@/hooks/core/useLayoutHeight'
  import MarkmapPreview from './modules/markmap-preview.vue'
  import MindmapHistoryDrawer from './modules/mindmap-history-drawer.vue'

  defineOptions({ name: 'AiMindmap' })

  /** 导图复用对话模型 */
  const CHAT_MODEL_TYPE = 'CHAT'

  const { containerMinHeight } = useAutoLayoutHeight()

  const modelOptions = ref<Api.AiModelManage.AiModelListItem[]>([])
  const modelLoading = ref(false)
  const selectedModelId = ref('')
  const prompt = ref('')
  /** 当前分组内已生成的各版导图（含流式中的最新一版） */
  const versions = ref<Api.AiMindmap.AiMindmapVersion[]>([])
  /** 预览区当前查看的版本下标 */
  const activeVersionIndex = ref(0)
  const generating = ref(false)
  const historyVisible = ref(false)
  /** 分组 id；续写时传给后端以挂载 HistoryAdvisor */
  const currentRecordId = ref<string>()
  /** 用于中止进行中的 SSE 请求 */
  let abortController: AbortController | null = null

  /** 拉取启用中的对话模型；优先选默认模型 */
  const loadModels = async (keyword = '') => {
    modelLoading.value = true
    try {
      modelOptions.value = await fetchGetAiModelSelectList({
        status: 1,
        modelType: CHAT_MODEL_TYPE,
        modelName: keyword || undefined
      })
      if (!selectedModelId.value) {
        const defaultModel = modelOptions.value.find((item) => item.isDefault === 1)
        selectedModelId.value = defaultModel?.id || modelOptions.value[0]?.id || ''
      }
    } finally {
      modelLoading.value = false
    }
  }

  const handleModelSearch = (keyword: string) => {
    loadModels(keyword)
  }

  /** 新开分组：清空 id 与版本列表，后续生成无历史上下文 */
  const handleNewGroup = () => {
    handleStop()
    currentRecordId.value = undefined
    versions.value = []
    activeVersionIndex.value = 0
  }

  /** 中止流式生成 */
  const handleStop = () => {
    abortController?.abort()
    abortController = null
    generating.value = false
  }

  /** 发起流式生成，增量写入当前版本 markdown */
  const handleGenerate = async () => {
    if (!selectedModelId.value) {
      ElMessage.warning('请先选择对话模型')
      return
    }
    if (!prompt.value.trim()) {
      ElMessage.warning('请输入提示词')
      return
    }

    handleStop()
    generating.value = true
    abortController = new AbortController()
    const content = prompt.value.trim()

    // 追加一版空大纲，流式过程中往这一版写入；预览自动切到最新版
    versions.value = [...versions.value, { prompt: content, markdown: '' }]
    activeVersionIndex.value = versions.value.length - 1
    const versionIndex = activeVersionIndex.value

    try {
      await fetchPostAiGenerateMindmapStream(
        {
          id: currentRecordId.value || undefined,
          modelId: selectedModelId.value,
          content
        },
        {
          signal: abortController.signal,
          onMessage: (data) => {
            // 首包带回分组 id 后绑定，同组续写可带历史
            if (data.id && !currentRecordId.value) {
              currentRecordId.value = data.id
            }
            if (data.content) {
              // 整表替换触发预览对 markdown 的 watch
              versions.value = versions.value.map((item, index) =>
                index === versionIndex ? { ...item, markdown: item.markdown + data.content } : item
              )
            }
          },
          onDone: () => {
            generating.value = false
            abortController = null
            ElMessage.success('生成完成')
          },
          onError: () => {
            generating.value = false
            abortController = null
          }
        }
      )
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        ElMessage.error((error as Error).message || '生成失败')
      }
      generating.value = false
      abortController = null
    }
  }

  /** 从历史抽屉回填分组与全部版本，默认看最新一版 */
  const handleHistorySelect = (payload: {
    recordId: string
    modelId: string
    versions: Api.AiMindmap.AiMindmapVersion[]
  }) => {
    currentRecordId.value = payload.recordId
    if (payload.modelId) {
      selectedModelId.value = payload.modelId
    }
    versions.value = payload.versions || []
    // 默认看最新一版；组内多版可在预览区切换
    activeVersionIndex.value = Math.max(0, versions.value.length - 1)
  }

  onMounted(() => {
    loadModels()
  })

  onBeforeUnmount(() => {
    handleStop()
  })
</script>
