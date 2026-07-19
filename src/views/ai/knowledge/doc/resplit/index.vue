<!-- 知识库文档重新拆分：两步向导（配置预览 → 确认） -->
<template>
  <div class="page-content flex flex-col !p-0 h-full min-h-0">
    <div class="flex-c px-4 py-3 border-b border-g-300 shrink-0">
      <ElButton link type="primary" @click="handleBack">
        <ArtSvgIcon icon="ri:arrow-left-line" class="mr-1" />
        返回
      </ElButton>
      <span class="ml-2 text-base font-medium truncate">
        重新拆分 - {{ docDetail?.docTitle || '' }}
      </span>
    </div>

    <div class="px-6 py-4 shrink-0">
      <ElSteps :active="currentStep" align-center finish-status="success">
        <ElStep title="数据处理" description="配置分片规则并预览" />
        <ElStep title="确认拆分" description="确认配置后重新入库" />
      </ElSteps>
    </div>

    <div class="flex-1 min-h-0 px-6 pb-4 overflow-hidden">
      <!-- Step 1：配置 + 预览 -->
      <div v-show="currentStep === 0" class="h-full min-h-0 flex flex-col">
        <div class="flex-1 min-h-0 grid grid-cols-12 gap-4">
          <div
            class="col-span-4 min-h-0 flex flex-col rounded-xl border border-g-300 bg-g-100/10 overflow-hidden"
          >
            <SliceConfigPanel v-model="sliceConfig" @change="handleSliceConfigChange" />
          </div>
          <div
            class="col-span-8 min-h-0 flex flex-col rounded-xl border border-g-300 bg-g-100/10 overflow-hidden p-4"
          >
            <div class="shrink-0 flex-cb mb-3">
              <div>
                <div class="text-sm font-medium">分片预览</div>
                <div class="text-xs text-g-500 mt-1">
                  {{ docDetail?.docTitle }}
                  <template v-if="docDetail?.fileSize">
                    · {{ formatFileSize(docDetail.fileSize) }}
                  </template>
                </div>
              </div>
            </div>
            <ChunkPreviewPanel :chunks="previewChunks" :loading="previewLoading" />
          </div>
        </div>
      </div>

      <!-- Step 2：确认 -->
      <div v-show="currentStep === 1" class="max-w-3xl mx-auto pt-4">
        <ElAlert
          type="warning"
          :closable="false"
          show-icon
          title="重新拆分将删除该文档现有分片与向量，并按新规则重新入库"
          class="mb-4"
        />
        <div class="rounded-xl border border-g-300 overflow-hidden">
          <div class="px-4 py-3 border-b border-g-300 bg-g-100/20">
            <span class="font-medium">拆分确认</span>
          </div>
          <ElDescriptions :column="1" border class="!m-0">
            <ElDescriptionsItem label="文档">{{ docDetail?.docTitle }}</ElDescriptionsItem>
            <ElDescriptionsItem label="分片模式">
              {{ sliceModeDict.getLabel(sliceConfig.mode) || sliceConfig.mode }}
            </ElDescriptionsItem>
            <ElDescriptionsItem label="预览分片数">{{ previewChunks.length }}</ElDescriptionsItem>
          </ElDescriptions>
        </div>
      </div>
    </div>

    <div class="flex justify-center gap-3 py-4 border-t border-g-300 shrink-0">
      <ElButton v-if="currentStep > 0" @click="prevStep">上一步</ElButton>
      <ElButton v-if="currentStep < 1" type="primary" :disabled="!canNext" @click="nextStep">
        下一步
      </ElButton>
      <ArtButtonDebounce
        v-if="currentStep === 1"
        v-auth="'submit'"
        type="primary"
        :on-click="handleSubmit"
      >
        开始拆分
      </ArtButtonDebounce>
    </div>
  </div>
</template>

<script setup lang="ts">
  /**
   * 文档重新拆分向导
   * 两步：配置分片并预览 → 确认提交（无上传步骤，沿用文档原文件）
   */
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import {
    fetchGetAiKnowledgeDocDetail,
    fetchPostAiKnowledgeDocAgainSplit,
    fetchPostAiKnowledgeDocSeparateDoc
  } from '@/api/ai/ai-knowledge-doc'
  import { useDict } from '@/utils'
  import SliceConfigPanel from '../upload/modules/slice-config-panel.vue'
  import ChunkPreviewPanel from '../upload/modules/chunk-preview-panel.vue'
  import {
    buildSeparateParam,
    canPreviewSeparate,
    DEFAULT_SLICE_CONFIG,
    formatFileSize,
    type SliceConfigForm,
    type SliceModeUi
  } from '@/views/ai/knowledge/utils/slice-config'

  defineOptions({ name: 'AiKnowledgeDocResplit' })

  const route = useRoute()
  const router = useRouter()
  const sliceModeDict = useDict('aiDocumentSliceMode')

  const knowledgeId = computed(() => String(route.params.knowledgeId || ''))
  const docId = computed(() => String(route.params.docId || ''))

  const docDetail = ref<Api.AiKnowledgeDocManage.AiKnowledgeDocDetail | null>(null)
  const currentStep = ref(0)
  const sliceConfig = ref<SliceConfigForm>({ ...DEFAULT_SLICE_CONFIG })
  const previewChunks = ref<Api.AiKnowledgeDocManage.SeparateDocumentItem[]>([])
  const previewLoading = ref(false)
  let previewTimer: ReturnType<typeof setTimeout> | null = null

  const fileItem = computed<Api.AiKnowledgeDocManage.DocFileItem | null>(() => {
    if (!docDetail.value?.fileUrl) return null
    return {
      fileName: docDetail.value.docTitle,
      fileUrl: docDetail.value.fileUrl,
      size: docDetail.value.fileSize
    }
  })

  const canNext = computed(() => !!fileItem.value && previewChunks.value.length > 0)

  const handleBack = () => {
    router.push({ name: 'AiKnowledgeDoc', params: { knowledgeId: knowledgeId.value } })
  }

  const loadDoc = async () => {
    docDetail.value = await fetchGetAiKnowledgeDocDetail(docId.value)
    if (!docDetail.value.fileUrl) {
      ElMessage.warning('该文档无可拆分文件（仅支持已上传文件的文档）')
      handleBack()
      return
    }
    const mode = docDetail.value.sliceMode as SliceModeUi | undefined
    if (mode && mode in DEFAULT_SLICE_CONFIG) {
      sliceConfig.value = { ...DEFAULT_SLICE_CONFIG, mode }
    } else if (mode) {
      sliceConfig.value = { ...DEFAULT_SLICE_CONFIG, mode }
    }
    await previewCurrentFile()
  }

  const previewCurrentFile = async () => {
    if (!fileItem.value || !canPreviewSeparate(sliceConfig.value)) {
      previewChunks.value = []
      return
    }
    previewLoading.value = true
    try {
      const param = buildSeparateParam([fileItem.value], sliceConfig.value)
      previewChunks.value = await fetchPostAiKnowledgeDocSeparateDoc(param)
    } catch {
      previewChunks.value = []
    } finally {
      previewLoading.value = false
    }
  }

  const schedulePreview = () => {
    if (previewTimer) clearTimeout(previewTimer)
    previewTimer = setTimeout(() => {
      previewCurrentFile()
    }, 400)
  }

  const handleSliceConfigChange = () => {
    schedulePreview()
  }

  const prevStep = () => {
    if (currentStep.value > 0) currentStep.value -= 1
  }

  const nextStep = () => {
    if (!canNext.value) return
    currentStep.value = 1
  }

  const handleSubmit = async () => {
    if (!fileItem.value) return
    await ElMessageBox.confirm('重新拆分将覆盖该文档现有分片，是否继续？', '确认重新拆分', {
      type: 'warning'
    })
    const separateParam = buildSeparateParam([fileItem.value], sliceConfig.value)
    await fetchPostAiKnowledgeDocAgainSplit({
      docId: docId.value,
      separateParam
    })
    ElMessage.success('已开始重新拆分')
    handleBack()
  }

  onMounted(async () => {
    await loadDoc()
  })

  onBeforeUnmount(() => {
    if (previewTimer) clearTimeout(previewTimer)
  })
</script>

<style scoped>
  .page-content {
    height: calc(var(--art-full-height, 100vh) - 24px);
  }
</style>
