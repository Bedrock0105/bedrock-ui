<template>
  <!-- 文档上传组件：拖拽上传 + 已上传文件列表 -->
  <div class="doc-file-upload">
    <ElUpload
      v-model:file-list="fileList"
      class="w-full"
      drag
      action="#"
      :accept="accept"
      :limit="MAX_FILES"
      :multiple="true"
      :auto-upload="true"
      :disabled="disabled"
      :show-file-list="false"
      :http-request="httpRequest"
      :before-upload="beforeUpload"
      :on-exceed="handleExceed"
      :on-remove="handleRemove"
    >
      <ElIcon class="el-icon--upload"><UploadFilled /></ElIcon>
      <div class="el-upload__text">点击或拖拽文件到此处上传</div>
      <template #tip>
        <div class="el-upload__tip text-g-500">
          支持 txt、docx、pdf、md、html、pptx 等，单文件最大 50MB，最多 {{ MAX_FILES }} 个
        </div>
      </template>
    </ElUpload>

    <div v-if="successFiles.length" class="uploaded-list mt-5">
      <div class="flex-cb mb-3">
        <span class="text-sm font-medium">已上传 {{ successFiles.length }} 个文件</span>
        <span class="text-xs text-g-500">共 {{ formatFileSize(totalSize) }}</span>
      </div>
      <div class="space-y-2">
        <div
          v-for="file in successFiles"
          :key="file.uid"
          class="uploaded-item flex-c gap-3 px-3 py-2.5 rounded-lg border border-g-300 bg-g-100/20"
        >
          <div class="flex-c shrink-0 size-9 rounded-lg bg-theme/10">
            <ArtSvgIcon :icon="getFileIcon(file.name)" class="text-lg text-theme" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-sm font-medium truncate">{{ file.name }}</div>
            <div class="text-xs text-g-500 mt-0.5">{{ formatFileSize(file.size) }}</div>
          </div>
          <ArtSvgIcon icon="ri:checkbox-circle-fill" class="text-lg text-success shrink-0" />
          <ElButton
            link
            type="danger"
            size="small"
            :disabled="disabled"
            class="shrink-0"
            @click="removeFile(file)"
          >
            移除
          </ElButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  /** 上传向导 Step1：拖拽上传文件到 OSS，并展示已上传列表 */
  import { UploadFilled } from '@element-plus/icons-vue'
  import { fetchPostUploadData } from '@/api/resource/oss'
  import { formatFileSize } from '@/views/ai/knowledge/utils/slice-config'
  import type { UploadRequestOptions, UploadUserFile } from 'element-plus'

  const MAX_FILES = 5
  const MAX_SIZE = 50 * 1024 * 1024
  const accept = '.txt,.md,.json,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.html,.htm'

  interface Props {
    modelValue: Api.AiKnowledgeDocManage.DocFileItem[]
    disabled?: boolean
  }

  interface Emits {
    (e: 'update:modelValue', value: Api.AiKnowledgeDocManage.DocFileItem[]): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  /** ElUpload 内部文件列表 */
  const fileList = ref<UploadUserFile[]>([])

  /** 上传成功的文件 */
  const successFiles = computed(() => fileList.value.filter((file) => file.status === 'success'))

  /** 已上传文件总大小 */
  const totalSize = computed(() =>
    successFiles.value.reduce((sum, file) => sum + (file.size ?? file.raw?.size ?? 0), 0)
  )

  /** 根据文件后缀返回图标 */
  const getFileIcon = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase() || ''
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

  /** 从 v-model 同步到 ElUpload 文件列表 */
  const syncFromModel = () => {
    fileList.value = props.modelValue.map((item, index) => ({
      uid: index,
      name: item.fileName,
      status: 'success' as const,
      url: item.fileUrl,
      size: item.size
    }))
  }

  watch(
    () => props.modelValue,
    () => syncFromModel(),
    { immediate: true, deep: true }
  )

  /** 将上传结果同步回 v-model */
  const emitItems = () => {
    const items = fileList.value
      .filter((file) => file.status === 'success')
      .map((file) => ({
        fileName: file.name,
        fileUrl: file.url || '',
        size: file.size ?? file.raw?.size
      }))
      .filter((item) => item.fileUrl)
    emit('update:modelValue', items)
  }

  const beforeUpload = (file: File) => {
    if (file.size > MAX_SIZE) {
      ElMessage.error(`文件 ${file.name} 超过 50MB 限制`)
      return false
    }
    return true
  }

  const handleExceed = () => {
    ElMessage.warning(`最多上传 ${MAX_FILES} 个文件`)
  }

  const handleRemove = () => {
    nextTick(emitItems)
  }

  const removeFile = (file: UploadUserFile) => {
    const index = fileList.value.findIndex((item) => item.uid === file.uid)
    if (index >= 0) fileList.value.splice(index, 1)
    emitItems()
  }

  const httpRequest = async (option: UploadRequestOptions) => {
    const formData = new FormData()
    formData.append(option.filename, option.file, option.file.name)
    const res = await fetchPostUploadData(formData, {}, option.onProgress)
    option.onSuccess?.(res)
    const target = fileList.value.find((item) => item.uid === option.file.uid)
    if (target) {
      target.url = res.url
      target.status = 'success'
      target.size = option.file.size
    }
    emitItems()
    return res
  }
</script>

<style scoped>
  .doc-file-upload :deep(.el-upload-dragger) {
    width: 100%;
  }
</style>
