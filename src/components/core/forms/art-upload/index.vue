<template>
  <ElUpload
    ref="uploadRef"
    v-model:file-list="localfileList"
    action="#"
    :class="{ 'upload-container': uploadDisabled }"
    :accept="accept"
    :limit="limit"
    :multiple="multiple"
    :name="name"
    :showFileList="showFileList"
    :listType="listType"
    :autoUpload="autoUpload"
    :disabled="disabled"
    :drag="drag"
    :on-preview="onLocalPreview"
    :on-success="onLocalSuccess"
    :on-progress="onLocalProgress"
    :http-request="httpRequest"
    v-bind="{ ...$attrs }"
  >
    <template v-if="$slots.trigger" #trigger>
      <slot name="trigger"></slot>
    </template>
    <template v-if="$slots.tip" #tip>
      <slot name="tip"></slot>
    </template>
    <template v-if="$slots.file" #file="source">
      <slot name="file" v-bind="source"></slot>
    </template>
    <template #default>
      <slot>
        <ElIcon v-if="listType === 'picture-card'" type="primary"><Plus /></ElIcon>
        <ElButton v-else type="primary">点击上传</ElButton>
      </slot>
    </template>
  </ElUpload>

  <!-- 图片预览对话框 -->
  <ElDialog v-model="dialogVisible">
    <img w-full :src="dialogImageUrl" alt="Preview Image" style="width: 100%; height: auto" />
  </ElDialog>
</template>
<script setup lang="ts">
  import { fetchPostUploadData } from '@/api/resource/oss'
  import { Plus } from '@element-plus/icons-vue'
  import type {
    UploadFile,
    UploadFiles,
    UploadUserFile,
    UploadProgressEvent,
    UploadRequestOptions,
    UploadInstance
  } from 'element-plus'
  defineOptions({
    name: 'ArtUpload'
  })
  interface Props {
    /**
     * 文件列表
     */
    fileList?: UploadUserFile[]
    /** 支持的文件 */
    accept?: string
    /** 允许上传的文件个数 */
    limit?: number
    /**上传时附带的额外参数*/
    data?: Record<string, string>
    /** 设置上传的请求头部*/
    headers?: Record<string, string>
    /**是否支持多选文件 */
    multiple?: boolean
    /**上传的文件字段名 */
    name?: string
    /**是否显示已上传文件列表 */
    showFileList?: boolean
    /** 文件列表的类型 */
    listType?: 'text' | 'picture' | 'picture-card'
    /**是否自动上传文件 */
    autoUpload?: boolean
    /**是否禁用上传 */
    disabled?: boolean
    /**是否启用拖拽上传 */
    drag?: boolean
    /**是否开启文件预览功能 */
    isPreview?: boolean
    /**上传数量到 limit是否隐藏上传按钮 listType 为 picture-card 时生效 */
    hideUploadBtn?: boolean
  }

  interface Emits {
    (e: 'update:file-list', value: UploadUserFile[]): void
    (e: 'preview', value: UploadFile): void
    (
      e: 'progress',
      evt: UploadProgressEvent,
      uploadFile: UploadFile,
      uploadFiles: UploadFiles
    ): void
    (
      e: 'success',
      response: Api.OssManage.OssResultFile,
      uploadFile: UploadFile,
      uploadFiles: UploadFiles
    ): void
  }

  const uploadRef = ref<UploadInstance>()
  const emit = defineEmits<Emits>()
  const props = withDefaults(defineProps<Props>(), {
    fileList: () => [],
    accept: '',
    limit: 1,
    drag: false,
    multiple: false,
    name: 'file',
    showFileList: true,
    listType: 'text',
    autoUpload: true,
    disabled: false,
    isPreview: true,
    hideUploadBtn: false
  })

  /**
   * 文件预览
   */
  const onLocalPreview = (file: UploadFile) => {
    if (props.isPreview) {
      dialogImageUrl.value = file.url || ''
      dialogVisible.value = true
    } else {
      emit('preview', file)
    }
  }
  const onLocalSuccess = (
    response: Api.OssManage.OssResultFile,
    uploadFile: UploadFile,
    uploadFiles: UploadFiles
  ) => {
    uploadFile.url = response.url
    emit('success', response, uploadFile, uploadFiles)
  }
  const onLocalProgress = (
    evt: UploadProgressEvent,
    uploadFile: UploadFile,
    uploadFiles: UploadFiles
  ) => {
    emit('progress', evt, uploadFile, uploadFiles)
  }

  const localfileList = computed({
    get() {
      return props.fileList
    },
    set(val) {
      emit('update:file-list', val)
    }
  })
  const uploadDisabled = computed(() => {
    if (!props.hideUploadBtn) {
      return false
    }
    return localfileList.value.length >= props.limit
  })

  const httpRequest = async (option: UploadRequestOptions) => {
    const formData = new FormData()
    if (props.data) {
      for (const [key, value] of Object.entries(props.data)) {
        formData.append(key, value)
      }
    }
    const localHeaders = props.headers ? props.headers : {}
    formData.append(option.filename, option.file, option.file.name)
    return fetchPostUploadData(formData, localHeaders, option.onProgress)
  }
  const dialogVisible = ref(false)
  const dialogImageUrl = ref('')

  const submit = () => {
    uploadRef.value!.submit()
  }

  defineExpose({
    ref: uploadRef,
    submit
  })
</script>
<style lang="scss" scoped>
  :deep(.el-upload--picture-card) {
    // 仅当存在 .upload-container 祖先时生效
    .upload-container & {
      display: none;
    }
  }
</style>
