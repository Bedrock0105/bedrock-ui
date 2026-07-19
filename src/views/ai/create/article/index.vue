<!-- AI 文章写作工作台：同组仅归档，每次生成互不影响 -->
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
          <div class="mt-0.5 text-xs text-g-500">同组仅归档结果，每次生成互不影响</div>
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
        <ArticleForm v-model="formModel" />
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
          生成文章
        </ElButton>
      </div>
    </div>

    <div class="box-border min-w-0 flex-1 p-4">
      <ArticlePreview
        v-model:active-index="activeVersionIndex"
        :loading="generating"
        :versions="versions"
      />
    </div>

    <ArticleHistoryDrawer v-model:visible="historyVisible" @select="handleHistorySelect" />
  </div>
</template>

<script setup lang="ts">
  /**
   * AI 文章写作页
   * - chatType=ARTICLE，与聊天/绘画/导图隔离
   * - 同组仅归档多轮结果，后端不喂历史，每次生成互不影响
   * - 右侧按「第 N 次尝试」切换预览，支持流式追加 markdown
   */
  import { fetchPostAiGenerateArticleStream } from '@/api/ai/ai-article'
  import { fetchGetAiModelSelectList } from '@/api/ai/ai-model'
  import { useAutoLayoutHeight } from '@/hooks/core/useLayoutHeight'
  import ArticleForm from './modules/article-form.vue'
  import ArticlePreview from './modules/article-preview.vue'
  import ArticleHistoryDrawer from './modules/article-history-drawer.vue'

  defineOptions({ name: 'AiArticle' })

  /** 文章写作复用对话模型 */
  const CHAT_MODEL_TYPE = 'CHAT'

  const { containerMinHeight } = useAutoLayoutHeight()

  /** 左侧表单默认空值（字典项由 ArticleForm 异步补全） */
  const createDefaultForm = (): Api.AiArticle.AiArticleFormModel => ({
    title: '',
    wordRange: '',
    genre: '',
    tone: '',
    language: '',
    format: '',
    keywords: '',
    extraRequirements: ''
  })

  const modelOptions = ref<Api.AiModelManage.AiModelListItem[]>([])
  const modelLoading = ref(false)
  const selectedModelId = ref('')
  const formModel = ref<Api.AiArticle.AiArticleFormModel>(createDefaultForm())
  /** 当前分组内各次生成结果（含流式进行中的最新一次） */
  const versions = ref<Api.AiArticle.AiArticleVersion[]>([])
  /** 预览区当前查看的尝试下标 */
  const activeVersionIndex = ref(0)
  const generating = ref(false)
  const historyVisible = ref(false)
  /** 分组 id；有值时同组追加归档，无值时创建新分组 */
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

  /** 新建分组：清空 id 与预览，不重置表单参数 */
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

  /** 校验表单后发起流式生成，并把增量内容写入当前尝试 */
  const handleGenerate = async () => {
    if (!selectedModelId.value) {
      ElMessage.warning('请先选择对话模型')
      return
    }
    if (!formModel.value.title.trim()) {
      ElMessage.warning('请输入文章标题')
      return
    }
    if (
      !formModel.value.wordRange ||
      !formModel.value.genre ||
      !formModel.value.tone ||
      !formModel.value.language ||
      !formModel.value.format
    ) {
      ElMessage.warning('请完善字数区间、文体、语气、语言与格式')
      return
    }
    if (!formModel.value.extraRequirements.trim()) {
      ElMessage.warning('请输入提示词')
      return
    }

    handleStop()
    generating.value = true
    abortController = new AbortController()
    const title = formModel.value.title.trim()

    // 先插入空结果，流式过程中往这一次写入；预览切到最新尝试
    versions.value = [...versions.value, { prompt: title, markdown: '' }]
    activeVersionIndex.value = versions.value.length - 1
    const versionIndex = activeVersionIndex.value

    try {
      await fetchPostAiGenerateArticleStream(
        {
          id: currentRecordId.value || undefined,
          modelId: selectedModelId.value,
          title,
          wordRange: formModel.value.wordRange,
          genre: formModel.value.genre,
          tone: formModel.value.tone,
          language: formModel.value.language,
          format: formModel.value.format,
          keywords: formModel.value.keywords.trim() || undefined,
          extraRequirements: formModel.value.extraRequirements.trim()
        },
        {
          signal: abortController.signal,
          onMessage: (data) => {
            // 首包带回分组 id 后绑定，后续同组生成可继续归档
            if (data.id && !currentRecordId.value) {
              currentRecordId.value = data.id
            }
            if (data.content) {
              // 整表替换，保证预览侧 watch 能收到 markdown 变化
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

  /** 从历史抽屉回填：绑定分组并展示全部尝试，默认看最新一次 */
  const handleHistorySelect = (payload: {
    recordId: string
    modelId: string
    versions: Api.AiArticle.AiArticleVersion[]
  }) => {
    currentRecordId.value = payload.recordId
    if (payload.modelId) {
      selectedModelId.value = payload.modelId
    }
    versions.value = payload.versions || []
    activeVersionIndex.value = Math.max(0, versions.value.length - 1)
  }

  onMounted(() => {
    loadModels()
  })

  onBeforeUnmount(() => {
    handleStop()
  })
</script>
