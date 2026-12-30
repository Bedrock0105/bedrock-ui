<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加配置' : '编辑配置'"
    width="50%"
    align-center
  >
    <ArtForm
      v-model="formData"
      label-width="140px"
      :span="12"
      ref="formRef"
      :rules="rules"
      :items="items"
      :show-reset="false"
      :show-submit="false"
    >
    </ArtForm>
    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ArtButtonDebounce type="primary" @click="handleSubmit">提交</ArtButtonDebounce>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import {
    fetchGetOssConfigDetail,
    fetchPostOssConfigSubmit,
    fetchPostOssConfigEdit
  } from '@/api/resource/oss-config'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'
  //字典相关
  const serviceProviderDict = useDict('ossServiceProvider')
  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }
  type OssConfigFormData = Api.OssConfigManage.OssConfigFormData

  const initFormDataParam: OssConfigFormData = markRaw({
    id: '',
    configName: '',
    configCode: '',
    serviceProvider: '',
    endpoint: '',
    accessKey: '',
    secretKey: '',
    bucketName: '',
    bucketRegion: 'cn-beijing',
    prefixPath: 'upload',
    publicUrl: '',
    status: 1,
    remark: ''
  })

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  // 对话框显示控制
  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const dialogType = computed(() => props.type)

  // 表单实例
  const formRef = ref<FormInstance>()

  // 表单数据
  const formData = reactive({ ...initFormDataParam })
  // 表单验证规则
  const rules: FormRules = {
    configName: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
    configCode: [{ required: true, message: '请输入配置编码', trigger: 'blur' }],
    serviceProvider: [{ required: true, message: '请选择OSS服务商', trigger: 'blur' }],
    endpoint: [{ required: true, message: '请输入OSS访问端点', trigger: 'blur' }],
    accessKey: [{ required: true, message: '请输入accessKey', trigger: 'blur' }],
    secretKey: [{ required: true, message: '请输入secretKey', trigger: 'blur' }],
    bucketName: [{ required: true, message: '请输入OSS存储桶名', trigger: 'blur' }],
    prefixPath: [{ required: true, message: '请输入存储路径前缀', trigger: 'blur' }]
  }
  /**表单内容 */
  const items = computed(() => [
    {
      label: '配置名称',
      key: 'configName',
      span: 24,
      type: 'input',
      props: {
        placeholder: '请输入配置名称'
      }
    },
    {
      label: '配置编码',
      key: 'configCode',
      type: 'input',
      placeholder: '请输入配置编码'
    },
    {
      label: 'OSS服务商',
      key: 'serviceProvider',
      type: 'select',
      props: {
        options: serviceProviderDict.getFormOptions(formData.serviceProvider),
        placeholder: '请选择OSS服务商'
      }
    },
    {
      label: 'OSS访问端点',
      key: 'endpoint',
      type: 'input',
      placeholder: '请输入OSS访问端点'
    },
    {
      label: 'accessKey',
      key: 'accessKey',
      type: 'input',
      placeholder: '请输入accessKey'
    },
    {
      label: 'secretKey',
      key: 'secretKey',
      type: 'input',
      placeholder: '请输入secretKey'
    },
    {
      label: 'OSS存储桶名',
      key: 'bucketName',
      type: 'input',
      placeholder: '请输入OSS存储桶名'
    },
    {
      label: '存储路径前缀',
      key: 'prefixPath',
      type: 'input',
      placeholder: '请输入存储路径前缀'
    },
    {
      label: '存储桶地域',
      key: 'bucketRegion',
      type: 'input',
      placeholder: '请输入存储桶地域'
    },
    {
      label: '公开访问URL前缀',
      key: 'publicUrl',
      type: 'input',
      placeholder: '默认是 OSS访问端点'
    },
    {
      label: '描述',
      key: 'remark',
      span: 24,
      type: 'input',
      props: { type: 'textarea', placeholder: '请输入描述' }
    }
  ])
  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.dataId
    if (!isEdit) {
      Object.assign(formData, initFormDataParam)
      return
    }
    fetchGetOssConfigDetail(props.dataId).then((res) => {
      Object.assign(formData, res)
    })
  }
  /**
   * 监听对话框状态变化
   * 当对话框打开时初始化表单数据并清除验证状态
   */
  watch(
    () => [props.visible, props.type, props.dataId],
    ([visible]) => {
      if (visible) {
        initFormData()
        nextTick(() => {
          formRef.value?.clearValidate()
        })
      }
    },
    { immediate: true }
  )
  /**
   * 提交表单
   * 验证通过后触发提交事件
   */
  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (valid) {
        if (dialogType.value !== 'add' && formData.id) {
          await fetchPostOssConfigEdit(formData)
        } else {
          await fetchPostOssConfigSubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
