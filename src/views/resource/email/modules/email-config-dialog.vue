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
    fetchGetEmailConfigDetail,
    fetchPostEmailConfigSubmit,
    fetchPostEmailConfigEdit
  } from '@/api/resource/email-config'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'
  //字典相关
  const serviceProviderDict = useDict('emailServiceProvider')
  const encyTypeDict = useDict('emailEncyType')
  const accountAuthDict = useDict('accountAuth')
  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }
  type EmailConfigFormData = Api.EmailConfigManage.EmailConfigFormData

  const initFormDataParam: EmailConfigFormData = markRaw({
    id: '',
    configName: '',
    configCode: '',
    serviceProvider: '',
    protocol: 'smtp',
    smtpServer: '',
    smtpPort: 465,
    encyType: 1,
    accountAuth: 1,
    username: '',
    password: '',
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
    serviceProvider: [{ required: true, message: '请选择邮件服务商', trigger: 'blur' }],
    smtpServer: [{ required: true, message: '请输入SMTP服务器', trigger: 'blur' }],
    smtpPort: [{ required: true, message: '请输入SMTP端口', trigger: 'blur' }],
    username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
    password: [{ required: true, message: '请输入密码/授权码', trigger: 'blur' }]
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
      label: '邮件服务商',
      key: 'serviceProvider',
      type: 'select',
      props: {
        options: serviceProviderDict.getFormOptions(formData.serviceProvider),
        placeholder: '请选择邮件服务商'
      }
    },
    {
      label: '协议',
      key: 'protocol',
      type: 'input',
      placeholder: '如：smtp'
    },
    {
      label: 'SMTP服务器',
      key: 'smtpServer',
      type: 'input',
      placeholder: '如：smtp.qq.com'
    },
    {
      label: 'SMTP端口',
      key: 'smtpPort',
      type: 'number',
      props: { min: 1, max: 65535, controlsPosition: 'right' }
    },
    {
      label: '加密类型',
      key: 'encyType',
      type: 'select',
      props: {
        options: encyTypeDict.getFormOptions(formData.encyType),
        placeholder: '请选择加密类型'
      }
    },
    {
      label: '账户验证',
      key: 'accountAuth',
      type: 'select',
      props: {
        options: accountAuthDict.getFormOptions(formData.accountAuth),
        placeholder: '请选择是否验证账户'
      }
    },
    {
      label: '用户名',
      key: 'username',
      type: 'input',
      placeholder: '请输入邮箱账号'
    },
    {
      label: '密码/授权码',
      key: 'password',
      type: 'input',
      props: { type: 'password', showPassword: true },
      placeholder: '请输入密码或授权码'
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
    fetchGetEmailConfigDetail(props.dataId).then((res) => {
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
          await fetchPostEmailConfigEdit(formData)
        } else {
          await fetchPostEmailConfigSubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
