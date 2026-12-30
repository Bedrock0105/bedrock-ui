<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加 API Key' : '编辑 API Key'"
    width="50%"
    align-center
  >
    <ArtForm
      v-model="formData"
      label-width="120px"
      :span="12"
      ref="formRef"
      :rules="rules"
      :items="items"
      :show-reset="false"
      :show-submit="false"
    />
    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ArtButtonDebounce type="primary" @click="handleSubmit">提交</ArtButtonDebounce>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'
  import {
    fetchGetAiApiKeyDetail,
    fetchPostAiApiKeyEdit,
    fetchPostAiApiKeySubmit
  } from '@/api/ai/ai-api-key'

  const platformDict = useDict('aiPlatform')

  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  type AiApiKeyFormData = Api.AiApiKeyManage.AiApiKeyFormData

  const initFormDataParam: AiApiKeyFormData = markRaw({
    id: '',
    keyName: '',
    apiKey: '',
    platform: '',
    baseUrl: '',
    apiPath: '',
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
    keyName: [{ required: true, message: '请输入名称', trigger: 'blur' }],
    apiKey: [{ required: true, message: '请输入 API Key', trigger: 'blur' }],
    platform: [{ required: true, message: '请选择厂商平台', trigger: 'change' }]
  }

  /** 表单内容 */
  const items = computed(() => [
    {
      label: '名称',
      key: 'keyName',
      span: 24,
      type: 'input',
      props: { placeholder: '请输入 API Key 名称，便于识别' }
    },
    {
      label: 'API Key',
      key: 'apiKey',
      span: 24,
      type: 'input',
      props: { placeholder: '请输入 API Key，请妥善保管' }
    },
    {
      label: '厂商平台',
      key: 'platform',
      type: 'select',
      props: {
        options: platformDict.getFormOptions(formData.platform),
        placeholder: '请选择 AI 厂商平台'
      }
    },
    {
      label: 'Base URL',
      key: 'baseUrl',
      type: 'input',
      span: 24,
      props: { placeholder: '可选，自定义 API 地址，如 https://api.openai.com' }
    },
    {
      label: 'API PATH',
      key: 'apiPath',
      type: 'input',
      span: 24,
      props: { placeholder: '可选，如 /v1/chat/completions，留空则使用厂商默认路径' }
    },
    {
      label: '描述',
      key: 'remark',
      span: 24,
      type: 'input',
      props: { type: 'textarea', placeholder: '请输入描述信息' }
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
    fetchGetAiApiKeyDetail(props.dataId).then((res) => {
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
          await fetchPostAiApiKeyEdit(formData)
        } else {
          await fetchPostAiApiKeySubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
