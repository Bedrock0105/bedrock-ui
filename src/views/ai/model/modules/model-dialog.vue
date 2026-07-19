<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加模型' : '编辑模型'"
    width="55%"
    align-center
  >
    <ArtForm
      v-model="formData"
      label-width="150px"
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
  import type { FormInstance, FormRules, UploadUserFile } from 'element-plus'
  import { ElAlert, ElIcon, ElTooltip } from 'element-plus'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'
  import {
    fetchGetAiModelDetail,
    fetchPostAiModelEdit,
    fetchPostAiModelSubmit
  } from '@/api/ai/ai-model'
  import { fetchGetAiApiKeyOptions } from '@/api/ai/ai-api-key'

  // 字典相关
  const modelTypeDict = useDict('aiModelType')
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

  type AiModelFormData = Api.AiModelManage.AiModelFormData & { uploadModelAvatar: UploadUserFile[] }

  /** 非对话类型的厂商支持提示（仅 UI，不限制提交） */
  const MODEL_TYPE_PLATFORM_TIPS: Record<string, string> = {
    IMAGE: 'OpenAI、Azure OpenAI、智谱、通义千问、硅基流动、火山方舟、xAI、千帆',
    SPEECH: 'OpenAI、通义千问、硅基流动、火山方舟',
    EMBEDDING:
      'OpenAI、Azure OpenAI、智谱、通义千问、MiniMax、Mistral、Ollama、Gemini、百川、Cohere、混元、硅基流动、火山方舟、千帆'
  }

  const initFormDataParam: AiModelFormData = markRaw({
    id: '',
    apiKeyId: '',
    modelName: '',
    modelAvatar: '',
    model: '',
    platform: '',
    modelType: 'CHAT',
    temperature: 0.7,
    maxTokens: 4096,
    maxMessages: 20,
    supportMultimodal: 0,
    sortOrder: 0,
    isDefault: 0,
    remark: '',
    uploadModelAvatar: []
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

  // API Key 配置下拉选项（bedrock_ai_api_key.id）
  const apiKeyOptions = ref<{ label: string; value: string }[]>([])

  /** 创建带提示的表单标签 */
  const createLabelTooltip = (label: string, tooltip: string) => {
    return () =>
      h('span', { class: 'flex items-center' }, [
        h('span', label),
        h(ElTooltip, { content: tooltip, placement: 'top' }, () =>
          h(ElIcon, { class: 'ml-0.5 cursor-help' }, () => h(QuestionFilled))
        )
      ])
  }

  const CHAT_MODEL_TYPE = 'CHAT'

  /** 是否为对话模型，仅对话模型需要配置温度、Token、上下文消息数与多模态 */
  const isChatModel = computed(() => formData.modelType === CHAT_MODEL_TYPE)

  /** 当前类型的厂商支持提示文案 */
  const platformSupportTip = computed(() => {
    const platforms = MODEL_TYPE_PLATFORM_TIPS[formData.modelType]
    if (!platforms) return ''
    return `当前已对接厂商：${platforms}`
  })

  // 表单验证规则（对话模型才校验温度、Max Tokens、最大消息数）
  const rules = computed(
    (): FormRules => ({
      apiKeyId: [{ required: true, message: '请选择 API Key 配置', trigger: 'change' }],
      modelName: [{ required: true, message: '请输入模型名称', trigger: 'blur' }],
      model: [{ required: true, message: '请输入模型标识', trigger: 'blur' }],
      platform: [{ required: true, message: '请选择厂商平台', trigger: 'change' }],
      modelType: [{ required: true, message: '请选择模型类型', trigger: 'change' }],
      ...(isChatModel.value
        ? {
            temperature: [
              { required: true, message: '请输入温度', trigger: 'blur' },
              {
                validator: (_rule, value, callback) => {
                  if (value === undefined || value === null || value === '') {
                    callback(new Error('请输入温度'))
                    return
                  }
                  const num = Number(value)
                  if (Number.isNaN(num) || num < 0 || num > 1) {
                    callback(new Error('温度范围为 0-1 的小数'))
                    return
                  }
                  callback()
                },
                trigger: 'blur'
              }
            ],
            maxTokens: [{ required: true, message: '请输入 Max Tokens', trigger: 'blur' }],
            maxMessages: [{ required: true, message: '请输入最大消息数量', trigger: 'blur' }]
          }
        : {})
    })
  )

  /** 对话模型专属表单项 */
  const chatConfigItems = [
    {
      label: createLabelTooltip(
        '温度',
        '控制输出随机性，取值 0-1 的小数。值越小越稳定，值越大越有创意'
      ),
      key: 'temperature',
      type: 'input-number',
      props: { min: 0, max: 1, step: 0.1, precision: 2, placeholder: '0-1 之间的小数' }
    },
    {
      label: createLabelTooltip('Max Tokens', '单条回复允许的最大 Token 数量，影响回复长度上限'),
      key: 'maxTokens',
      type: 'input-number',
      props: { min: 1, step: 1, placeholder: '如 4096' }
    },
    {
      label: createLabelTooltip('最大消息数', '上下文保留的最大消息数量，一问一答算一条'),
      key: 'maxMessages',
      type: 'input-number',
      props: { min: 1, step: 1, placeholder: '如 20' }
    },
    {
      label: createLabelTooltip('多模态', '是否支持图片识别等多模态输入'),
      key: 'supportMultimodal',
      type: 'switch',
      props: { activeValue: 1, inactiveValue: 0, activeText: '支持', inactiveText: '不支持' }
    }
  ]

  /** 表单内容 */
  const items = computed(() => [
    {
      label: 'API Key 配置',
      key: 'apiKeyId',
      type: 'select',
      props: {
        options: apiKeyOptions.value,
        placeholder: '请选择关联的 API Key 配置'
      }
    },
    {
      label: '模型名称',
      key: 'modelName',
      type: 'input',
      props: { placeholder: '请输入模型显示名称，如 GPT-4o' }
    },
    {
      label: '模型头像',
      key: 'uploadModelAvatar',
      type: 'uploadfile',
      span: 24,
      props: {
        accept: '.png,.jpg,.jpeg',
        fileList: formData.uploadModelAvatar,
        'onUpdate:file-list': (fileList: UploadUserFile[]) => {
          formData.uploadModelAvatar = fileList
        },
        listType: 'picture-card',
        hideUploadBtn: true
      }
    },
    {
      label: '模型标识',
      key: 'model',
      type: 'input',
      props: { placeholder: '请输入模型标识，如 gpt-4o、deepseek-chat' }
    },
    {
      label: '厂商平台',
      key: 'platform',
      type: 'select',
      props: {
        options: platformDict.getAll(),
        placeholder: '请选择 AI 厂商平台'
      }
    },
    {
      label: '模型类型',
      key: 'modelType',
      type: 'select',
      props: {
        options: modelTypeDict.getAll(),
        placeholder: '请选择模型类型：对话、图片、文字转语音、向量',
        disabled: dialogType.value === 'edit'
      }
    },
    ...(platformSupportTip.value
      ? [
          {
            label: '',
            key: 'platformSupportTip',
            span: 24,
            render: () =>
              h(ElAlert, {
                type: 'info',
                closable: false,
                showIcon: true,
                title: platformSupportTip.value
              })
          }
        ]
      : []),
    ...(isChatModel.value ? chatConfigItems : []),
    {
      label: createLabelTooltip('排序', '数值越小越靠前，影响列表与下拉展示顺序'),
      key: 'sortOrder',
      type: 'input-number',
      props: { min: 0, step: 1, placeholder: '如 0' }
    },
    {
      label: createLabelTooltip('默认模型', '同模型类型下仅一个默认；新对话优先选中默认模型'),
      key: 'isDefault',
      type: 'switch',
      props: { activeValue: 1, inactiveValue: 0 }
    },
    {
      label: '描述',
      key: 'remark',
      span: 24,
      type: 'input',
      props: { type: 'textarea', placeholder: '请输入描述信息' }
    }
  ])

  /** 加载 API Key 下拉选项 */
  const loadOptions = async () => {
    const apiKeyList = await fetchGetAiApiKeyOptions()
    apiKeyOptions.value = apiKeyList.map((item) => ({ label: item.keyName, value: item.id }))
  }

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
    fetchGetAiModelDetail(props.dataId).then((res) => {
      Object.assign(formData, res, {
        supportMultimodal: res.supportMultimodal ?? 0,
        uploadModelAvatar: [] as UploadUserFile[]
      })
      if (res.modelAvatar) {
        formData.uploadModelAvatar = [
          { uid: Date.now(), url: res.modelAvatar, name: res.modelAvatar, status: 'success' }
        ]
      }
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
        loadOptions()
        initFormData()
        nextTick(() => {
          formRef.value?.clearValidate()
        })
      }
    },
    { immediate: true }
  )

  /** 切换模型类型时清除对话专属字段的校验状态 */
  watch(
    () => formData.modelType,
    (modelType) => {
      if (modelType !== CHAT_MODEL_TYPE) {
        formData.supportMultimodal = 0
      }
      nextTick(() => {
        formRef.value?.clearValidate(['temperature', 'maxTokens', 'maxMessages'])
      })
    }
  )

  /**
   * 提交表单
   * 验证通过后触发提交事件
   */
  const handleSubmit = async () => {
    if (!formRef.value) return
    formData.modelAvatar = formData.uploadModelAvatar?.[0]?.url || ''
    if (formData.modelType !== CHAT_MODEL_TYPE) {
      formData.supportMultimodal = 0
    }
    await formRef.value.validate(async (valid) => {
      if (valid) {
        if (dialogType.value !== 'add' && formData.id) {
          await fetchPostAiModelEdit(formData)
        } else {
          await fetchPostAiModelSubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
