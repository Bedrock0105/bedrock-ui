<!-- AI 绘画工作台：左配置 / 右预览 / 历史抽屉 -->
<template>
  <div class="page-content flex !p-0 max-md:flex-col" :style="{ height: containerMinHeight }">
    <!-- 左侧配置 -->
    <div
      class="box-border flex w-[480px] shrink-0 flex-col border-r border-g-300 max-md:w-full max-md:border-r-0 max-md:border-b"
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
          placeholder="选择图片模型"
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
        <component :is="formComponent" v-model="formModel" />
      </ElScrollbar>

      <div class="flex flex-wrap gap-2 border-t border-g-300 px-4 py-3">
        <ElButton @click="handleNewGroup">新建分组</ElButton>
        <ElButton @click="historyVisible = true">记录</ElButton>
        <ElButton type="primary" class="flex-1" :loading="generating" @click="handleGenerate">
          生成图片
        </ElButton>
      </div>
    </div>

    <!-- 右侧预览 -->
    <div class="box-border min-w-0 flex-1 p-4">
      <ImagePreview :loading="generating" :rounds="resultRounds" />
    </div>

    <ImageHistoryDrawer v-model:visible="historyVisible" @select="handleHistorySelect" />
  </div>
</template>

<script setup lang="ts">
  /**
   * AI 绘画工作台
   * - chatType=IMAGE，同组仅归档，每次生成互不影响（不喂模型历史）
   * - 按厂商平台动态切换左侧参数表单
   */
  import { fetchPostAiGenerateImage } from '@/api/ai/ai-image'
  import { fetchGetAiModelSelectList } from '@/api/ai/ai-model'
  import { useAutoLayoutHeight } from '@/hooks/core/useLayoutHeight'
  import ImagePreview from './modules/image-preview.vue'
  import ImageHistoryDrawer from './modules/image-history-drawer.vue'
  import {
    createDefaultImageForm,
    DEFAULT_RESPONSE_FORMAT,
    type ImageFormModel
  } from './modules/forms/form-types'
  import { resolveImageFormComponent } from './modules/forms/image-form-registry'

  defineOptions({ name: 'AiPainting' })

  /** 仅展示图片类模型 */
  const IMAGE_MODEL_TYPE = 'IMAGE'

  const { containerMinHeight } = useAutoLayoutHeight()

  const modelOptions = ref<Api.AiModelManage.AiModelListItem[]>([])
  const modelLoading = ref(false)
  const selectedModelId = ref('')
  const formModel = ref<ImageFormModel>(createDefaultImageForm())
  const generating = ref(false)
  const historyVisible = ref(false)
  /** 当前分组内各轮生成结果（按时间正序堆叠预览） */
  const resultRounds = ref<Api.AiPainting.AiImageRound[]>([])
  /** 分组 id；有值时同组追加归档 */
  const currentRecordId = ref<string>()
  /** 用于检测厂商切换，切换后重置平台相关参数 */
  const lastPlatform = ref<string>()

  const selectedModel = computed(() =>
    modelOptions.value.find((item) => item.id === selectedModelId.value)
  )

  /** 按当前模型厂商解析对应表单组件 */
  const formComponent = computed(() => resolveImageFormComponent(selectedModel.value?.platform))

  /** 拉取启用中的图片模型；优先选默认模型 */
  const loadModels = async (keyword = '') => {
    modelLoading.value = true
    try {
      modelOptions.value = await fetchGetAiModelSelectList({
        status: 1,
        modelType: IMAGE_MODEL_TYPE,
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

  /** 按当前模型重建表单默认值；可选保留提示词 */
  const resetFormForPlatform = (keepContent = false) => {
    const content = keepContent ? formModel.value.content : ''
    formModel.value = {
      ...createDefaultImageForm(selectedModelId.value),
      content,
      recordId: currentRecordId.value
    }
  }

  // 切换模型时同步 modelId；若厂商变化则重置平台参数
  watch(
    selectedModelId,
    (modelId, prevId) => {
      formModel.value.modelId = modelId
      const platform = selectedModel.value?.platform
      if (prevId && lastPlatform.value && platform && platform !== lastPlatform.value) {
        ElMessage.info('已切换厂商，参数已重置为该平台默认值')
        resetFormForPlatform(true)
      }
      lastPlatform.value = platform
    },
    { immediate: true }
  )

  /** 新开一组归档：清空分组与预览，保留模型与提示词 */
  const handleNewGroup = () => {
    currentRecordId.value = undefined
    resultRounds.value = []
    formModel.value = {
      ...formModel.value,
      recordId: undefined
    }
  }

  /** 清洗 extra：去掉空值，并保证 responseFormat 有默认 */
  const sanitizeExtra = (extra?: Record<string, unknown>) => {
    const cleaned: Record<string, unknown> = {
      responseFormat: DEFAULT_RESPONSE_FORMAT
    }
    if (extra) {
      Object.entries(extra).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return
        cleaned[key] = value
      })
    }
    if (!cleaned.responseFormat) {
      cleaned.responseFormat = DEFAULT_RESPONSE_FORMAT
    }
    return cleaned
  }

  /** 历史回填时用最后一轮参数还原左侧表单 */
  const applyLastRoundToForm = (round?: Api.AiPainting.AiImageRound, fallbackModelId?: string) => {
    if (!round) return
    const modelId = round.params?.modelId || fallbackModelId || selectedModelId.value
    if (modelId) {
      selectedModelId.value = modelId
    }
    formModel.value = {
      ...createDefaultImageForm(modelId),
      ...round.params,
      modelId,
      content: round.content || round.params?.content || '',
      extra: { ...(round.params?.extra || {}) },
      recordId: currentRecordId.value
    }
  }

  /** 同步生成图片，成功后追加一轮到预览 */
  const handleGenerate = async () => {
    if (!selectedModelId.value) {
      ElMessage.warning('请先选择图片模型')
      return
    }
    if (!formModel.value.content?.trim()) {
      ElMessage.warning('请输入提示词')
      return
    }
    generating.value = true
    try {
      const content = formModel.value.content.trim()
      const extra = sanitizeExtra(formModel.value.extra)
      const payload: Api.AiPainting.AiImageParam = {
        ...formModel.value,
        modelId: selectedModelId.value,
        recordId: currentRecordId.value || undefined,
        content,
        extra
      }
      const result = await fetchPostAiGenerateImage(payload)
      currentRecordId.value = result.recordId
      const images = result.images || []
      resultRounds.value = [
        ...resultRounds.value,
        {
          content,
          params: {
            modelId: selectedModelId.value,
            content,
            width: formModel.value.width,
            height: formModel.value.height,
            number: formModel.value.number,
            style: formModel.value.style,
            quality: formModel.value.quality,
            extra
          },
          images
        }
      ]
      const successCount = images.filter((item) => item.success).length
      if (successCount > 0) {
        ElMessage.success(`生成完成：${successCount} 张成功`)
      } else {
        ElMessage.warning('未生成成功图片，请检查模型或参数')
      }
    } finally {
      generating.value = false
    }
  }

  /** 从历史抽屉回填分组、全部轮次，并用最后一轮还原表单 */
  const handleHistorySelect = (payload: {
    recordId: string
    modelId: string
    rounds: Api.AiPainting.AiImageRound[]
  }) => {
    currentRecordId.value = payload.recordId
    resultRounds.value = payload.rounds || []
    const lastRound = resultRounds.value[resultRounds.value.length - 1]
    applyLastRoundToForm(lastRound, payload.modelId)
  }

  onMounted(() => {
    loadModels()
  })
</script>
