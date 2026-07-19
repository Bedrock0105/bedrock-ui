<!-- 知识库文档上传向导 -->
<template>
  <div class="page-content flex flex-col !p-0 h-full min-h-0">
    <div class="flex-c px-4 py-3 border-b border-g-300 shrink-0">
      <ElButton link type="primary" @click="handleBack">
        <ArtSvgIcon icon="ri:arrow-left-line" class="mr-1" />
        返回
      </ElButton>
      <span class="ml-2 text-base font-medium">上传文档 - {{ knowledgeName || '' }}</span>
    </div>

    <div class="px-6 py-4 shrink-0">
      <ElSteps :active="currentStep" align-center finish-status="success">
        <ElStep title="选择文件" description="上传待处理的数据文件" />
        <ElStep title="数据处理" description="配置分片规则并预览" />
        <ElStep title="确认上传" description="确认文件并开始处理" />
      </ElSteps>
    </div>

    <div class="flex-1 min-h-0 px-6 pb-4 overflow-hidden">
      <!-- Step 1 -->
      <div v-show="currentStep === 0" class="max-w-3xl mx-auto pt-4">
        <DocFileUpload v-model="uploadFiles" />
      </div>

      <!-- Step 2 -->
      <div v-show="currentStep === 1" class="h-full min-h-0 flex flex-col">
        <div class="flex-1 min-h-0 grid grid-cols-12 gap-4">
          <div
            class="col-span-3 min-h-0 flex flex-col rounded-xl border border-g-300 bg-g-100/10 overflow-hidden"
          >
            <SliceConfigPanel v-model="sliceConfig" @change="handleSliceConfigChange" />
          </div>
          <div
            class="col-span-3 min-h-0 flex flex-col rounded-xl border border-g-300 bg-g-100/10 overflow-hidden"
          >
            <div class="shrink-0 px-4 pt-4 pb-3 border-b border-g-300">
              <div class="text-sm font-medium">待处理文件</div>
              <div class="text-xs text-g-500 mt-1">共 {{ uploadFiles.length }} 个</div>
            </div>
            <ElScrollbar class="flex-1 min-h-0">
              <div class="p-3 space-y-2">
                <div
                  v-for="(file, index) in uploadFiles"
                  :key="index"
                  class="file-item p-3 rounded-lg cursor-pointer border transition-colors"
                  :class="
                    selectedFileIndex === index
                      ? 'border-theme bg-theme/5'
                      : 'border-g-300 hover:bg-active-color/20'
                  "
                  @click="selectFile(index)"
                >
                  <div class="flex items-start gap-2">
                    <ArtSvgIcon icon="ri:file-line" class="text-lg text-g-500 shrink-0 mt-0.5" />
                    <div class="min-w-0 flex-1">
                      <div class="text-sm truncate">{{ file.fileName }}</div>
                      <div class="text-xs text-g-500 mt-1">{{ formatFileSize(file.size) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </ElScrollbar>
          </div>
          <div
            class="col-span-6 min-h-0 flex flex-col rounded-xl border border-g-300 bg-g-100/10 overflow-hidden p-4"
          >
            <ChunkPreviewPanel :chunks="previewChunks" :loading="previewLoading" />
          </div>
        </div>
      </div>

      <!-- Step 3 -->
      <div v-show="currentStep === 2" class="max-w-4xl mx-auto pt-4">
        <div class="rounded-xl border border-g-300 overflow-hidden">
          <div class="px-4 py-3 border-b border-g-300 bg-g-100/20">
            <span class="font-medium">待处理文件</span>
          </div>
          <ElTable :data="uploadFiles" border>
            <ElTableColumn prop="fileName" label="文件名" min-width="220" />
            <ElTableColumn label="文件大小" width="120">
              <template #default="{ row }">{{ formatFileSize(row.size) }}</template>
            </ElTableColumn>
            <ElTableColumn label="分片模式" width="160">
              <template #default>
                {{ sliceModeDict.getLabel(sliceConfig.mode) || sliceConfig.mode }}
              </template>
            </ElTableColumn>
          </ElTable>
        </div>
      </div>
    </div>

    <div class="flex justify-center gap-3 py-4 border-t border-g-300 shrink-0">
      <ElButton v-if="currentStep > 0" @click="prevStep">上一步</ElButton>
      <ElButton v-if="currentStep < 2" type="primary" :disabled="!canNext" @click="nextStep">
        下一步
      </ElButton>
      <ArtButtonDebounce
        v-if="currentStep === 2"
        v-auth="'submit'"
        type="primary"
        :on-click="handleSubmit"
      >
        开始处理
      </ArtButtonDebounce>
    </div>
  </div>
</template>

<script setup lang="ts">
  /**
   * 知识库文档上传向导
   * 三步流程：选择文件 → 配置分片并预览 → 确认提交
   * 注意：不使用 sessionStorage，刷新或重新进入页面会清空已选文件和配置
   */
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { fetchGetAiKnowledgeDetail } from '@/api/ai/ai-knowledge'
  import {
    fetchPostAiKnowledgeDocSeparateDoc,
    fetchPostAiKnowledgeDocSubmit
  } from '@/api/ai/ai-knowledge-doc'
  import { useDict } from '@/utils'
  import DocFileUpload from './modules/doc-file-upload.vue'
  import SliceConfigPanel from './modules/slice-config-panel.vue'
  import ChunkPreviewPanel from './modules/chunk-preview-panel.vue'
  import {
    buildSeparateParam,
    canPreviewSeparate,
    DEFAULT_SLICE_CONFIG,
    formatFileSize,
    type SliceConfigForm
  } from '@/views/ai/knowledge/utils/slice-config'

  defineOptions({ name: 'AiKnowledgeDocUpload' })

  const route = useRoute()
  const router = useRouter()
  const sliceModeDict = useDict('aiDocumentSliceMode')

  /** 当前知识库 id（来自路由参数） */
  const knowledgeId = computed(() => String(route.params.knowledgeId || ''))
  /** 知识库名称，用于页面标题展示 */
  const knowledgeName = ref('')
  /** 当前向导步骤：0=选择文件，1=数据处理，2=确认上传 */
  const currentStep = ref(0)
  /** 已上传的文件列表（OSS url + 文件名 + 大小） */
  const uploadFiles = ref<Api.AiKnowledgeDocManage.DocFileItem[]>([])
  /** 分片规则配置 */
  const sliceConfig = ref<SliceConfigForm>({ ...DEFAULT_SLICE_CONFIG })
  /** 当前选中预览的文件索引 */
  const selectedFileIndex = ref(0)
  /** 分片预览结果 */
  const previewChunks = ref<Api.AiKnowledgeDocManage.SeparateDocumentItem[]>([])
  /** 分片预览 loading */
  const previewLoading = ref(false)
  /** 分片预览防抖定时器 */
  let previewTimer: ReturnType<typeof setTimeout> | null = null

  /** 是否可进入下一步 */
  const canNext = computed(() => {
    if (currentStep.value === 0) return uploadFiles.value.length > 0
    if (currentStep.value === 1) return uploadFiles.value.length > 0
    return true
  })

  /** 加载知识库名称 */
  const loadKnowledge = async () => {
    const detail = await fetchGetAiKnowledgeDetail(knowledgeId.value)
    knowledgeName.value = detail.knowledgeName || ''
  }

  /** 返回文档管理页 */
  const handleBack = () => {
    router.push({ name: 'AiKnowledgeDoc', params: { knowledgeId: knowledgeId.value } })
  }

  /** 预览当前选中文件的分片结果 */
  const previewCurrentFile = async () => {
    const file = uploadFiles.value[selectedFileIndex.value]
    if (!file || !canPreviewSeparate(sliceConfig.value)) {
      previewChunks.value = []
      return
    }
    previewLoading.value = true
    try {
      const param = buildSeparateParam([file], sliceConfig.value)
      previewChunks.value = await fetchPostAiKnowledgeDocSeparateDoc(param)
    } catch {
      previewChunks.value = []
    } finally {
      previewLoading.value = false
    }
  }

  /** 分片配置变更防抖预览（避免频繁调接口） */
  const schedulePreview = () => {
    if (previewTimer) clearTimeout(previewTimer)
    previewTimer = setTimeout(() => {
      previewCurrentFile()
    }, 400)
  }

  /** 切换预览文件 */
  const selectFile = async (index: number) => {
    selectedFileIndex.value = index
    await previewCurrentFile()
  }

  /** 分片规则变更回调 */
  const handleSliceConfigChange = () => {
    schedulePreview()
  }

  /** 上一步 */
  const prevStep = () => {
    if (currentStep.value > 0) currentStep.value -= 1
  }

  /** 下一步 */
  const nextStep = async () => {
    if (!canNext.value) return
    if (currentStep.value === 0) {
      currentStep.value = 1
      await previewCurrentFile()
      return
    }
    if (currentStep.value === 1) {
      currentStep.value = 2
    }
  }

  /** 提交上传：拆分并入库 */
  const handleSubmit = async () => {
    const separateParam = buildSeparateParam(uploadFiles.value, sliceConfig.value)
    await fetchPostAiKnowledgeDocSubmit({
      knowledgeId: knowledgeId.value,
      separateParam
    })
    ElMessage.success('处理成功')
    router.push({ name: 'AiKnowledgeDoc', params: { knowledgeId: knowledgeId.value } })
  }

  onMounted(async () => {
    await loadKnowledge()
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
