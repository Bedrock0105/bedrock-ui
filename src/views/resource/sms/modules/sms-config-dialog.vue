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
    fetchGetSmsConfigDetail,
    fetchPostSmsConfigSubmit,
    fetchPostSmsConfigEdit
  } from '@/api/resource/sms-config'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'
  //字典相关
  const serviceProviderDict = useDict('smsServiceProvider')
  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }
  type SmsConfigFormData = Api.SmsConfigManage.SmsConfigFormData

  const initFormDataParam: SmsConfigFormData = markRaw({
    id: '',
    configName: '',
    configCode: '',
    serviceProvider: '',
    apiKey: '',
    apiSecret: '',
    signature: '',
    templateId: '',
    endpoint: '',
    region: 'cn-hangzhou',
    appId: '',
    sender: '',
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
    serviceProvider: [{ required: true, message: '请选择短信服务商', trigger: 'blur' }],
    apiKey: [{ required: true, message: '请输入API账号', trigger: 'blur' }],
    signature: [{ required: true, message: '请输入短信签名', trigger: 'blur' }],
    templateId: [{ required: true, message: '请输入模板ID', trigger: 'blur' }]
  }

  /**表单内容 */
  const items = computed(() => [
    {
      label: '配置名称',
      key: 'configName',
      span: 24,
      type: 'input',
      props: { placeholder: '请输入配置名称' }
    },
    {
      label: '配置编码',
      key: 'configCode',
      type: 'input',
      placeholder: '请输入配置编码'
    },
    {
      label: '短信服务商',
      key: 'serviceProvider',
      type: 'select',
      props: {
        options: serviceProviderDict.getFormOptions(formData.serviceProvider),
        placeholder: '请选择短信服务商'
      }
    },
    {
      label: 'API账号',
      key: 'apiKey',
      type: 'input',
      placeholder: '请输入API账号'
    },
    {
      label: 'API密钥',
      key: 'apiSecret',
      type: 'input',
      placeholder: '请输入API密钥'
    },
    {
      label: '短信签名',
      key: 'signature',
      type: 'input',
      placeholder: '请输入短信签名'
    },
    {
      label: '模板ID',
      key: 'templateId',
      type: 'input',
      placeholder: '请输入模板ID'
    },
    {
      label: '服务端点',
      key: 'endpoint',
      type: 'input',
      placeholder: '可选，未配置时使用默认端点'
    },
    {
      label: '服务地域',
      key: 'region',
      type: 'input',
      placeholder: '如：cn-hangzhou、ap-guangzhou'
    },
    {
      label: 'AppId',
      key: 'appId',
      type: 'input',
      placeholder: '仅腾讯云需要'
    },
    {
      label: '通道号',
      key: 'sender',
      type: 'input',
      placeholder: '仅华为云需要'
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
    fetchGetSmsConfigDetail(props.dataId).then((res) => {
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
          await fetchPostSmsConfigEdit(formData)
        } else {
          await fetchPostSmsConfigSubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
