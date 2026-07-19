<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加向量库' : '编辑向量库'"
    width="58%"
    align-center
  >
    <ElAlert
      v-if="typeHint"
      class="mb-4"
      :title="typeHint.title"
      :description="typeHint.description"
      type="info"
      :closable="false"
      show-icon
    />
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
  import type { FormInstance, FormRules } from 'element-plus'
  import { ElIcon, ElTooltip } from 'element-plus'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'
  import {
    fetchGetAiVectorDbDetail,
    fetchPostAiVectorDbEdit,
    fetchPostAiVectorDbSubmit
  } from '@/api/ai/ai-vector-db'

  type VectorDbType = 'REDIS' | 'MILVUS' | 'ELASTICSEARCH' | 'SIMPLE'

  interface VectorDbFieldHint {
    title: string
    description: string
    hostPlaceholder: string
    defaultPort: number
    databaseNameLabel: string
    databaseNamePlaceholder: string
    databaseNameTooltip: string
    collectionNameLabel?: string
    collectionNamePlaceholder?: string
    collectionNameTooltip?: string
    usernamePlaceholder: string
    passwordPlaceholder: string
  }

  /** 各向量数据库类型的表单提示 */
  const VECTOR_DB_HINTS: Record<VectorDbType, VectorDbFieldHint> = {
    REDIS: {
      title: 'Redis 向量数据库',
      description:
        '需 Redis Stack（RediSearch + RedisJSON）。索引名称对应 RediSearch 索引，Key 前缀用于隔离文档 Key。',
      hostPlaceholder: 'Redis Stack 主机地址',
      defaultPort: 6379,
      databaseNameLabel: '索引名称',
      databaseNamePlaceholder: '如 spring-ai-index',
      databaseNameTooltip: 'RediSearch 索引名称，默认 spring-ai-index',
      collectionNameLabel: 'Key 前缀',
      collectionNamePlaceholder: '如 embedding:',
      collectionNameTooltip: 'Redis 文档 Key 前缀，留空则使用系统默认值',
      usernamePlaceholder: '可选，Redis ACL 用户名',
      passwordPlaceholder: '可选，Redis 密码'
    },
    MILVUS: {
      title: 'Milvus 向量数据库',
      description:
        '连接 Milvus 服务。数据库名与集合名需与 Milvus 中实际配置一致，向量维度需与向量模型输出一致。',
      hostPlaceholder: 'Milvus 主机地址',
      defaultPort: 19530,
      databaseNameLabel: '数据库名',
      databaseNamePlaceholder: '如 default',
      databaseNameTooltip: 'Milvus 数据库名称',
      collectionNameLabel: '集合名',
      collectionNamePlaceholder: '如 vector_store',
      collectionNameTooltip: 'Milvus Collection 名称，留空则默认 vector_store',
      usernamePlaceholder: '可选，Milvus 用户名',
      passwordPlaceholder: '可选，Milvus 密码'
    },
    ELASTICSEARCH: {
      title: 'Elasticsearch 向量数据库',
      description:
        '连接 Elasticsearch 集群。索引名用于存储文档，向量字段名使用 Spring AI 默认值 embedding。',
      hostPlaceholder: 'Elasticsearch 主机地址',
      defaultPort: 9200,
      databaseNameLabel: '索引名称',
      databaseNamePlaceholder: '如 spring-ai-document-index',
      databaseNameTooltip: 'Elasticsearch 索引名称，默认 spring-ai-document-index',
      usernamePlaceholder: '可选，Elasticsearch 用户名',
      passwordPlaceholder: '可选，Elasticsearch 密码'
    },
    SIMPLE: {
      title: '本地向量存储',
      description:
        '基于内存 + JSON 文件持久化，适合开发测试。无需外部服务，向量数据按知识库与模型组合定时写入本地目录。',
      hostPlaceholder: '',
      defaultPort: 0,
      databaseNameLabel: '存储目录',
      databaseNamePlaceholder: '如 D:/data/vector-store，留空使用默认目录',
      databaseNameTooltip: '向量 JSON 文件存储目录，默认 ~/.bedrock/vector-store',
      usernamePlaceholder: '',
      passwordPlaceholder: ''
    }
  }

  // 字典相关
  const vectorDbTypeDict = useDict('aiVectorDbType')

  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  type AiVectorDbFormData = Api.AiVectorDbManage.AiVectorDbFormData

  const initFormDataParam: AiVectorDbFormData = markRaw({
    id: '',
    dbName: '',
    vectorDbType: 'REDIS',
    host: '',
    port: 6379,
    username: '',
    password: '',
    databaseName: '',
    collectionName: '',
    embeddingDimension: undefined,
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

  // 编辑回显期间不触发类型默认值覆盖
  const isInitializing = ref(false)

  /** 是否为本地向量存储，无需连接信息 */
  const isSimpleType = computed(() => formData.vectorDbType === 'SIMPLE')

  const currentHint = computed(() => {
    const type = formData.vectorDbType as VectorDbType
    return VECTOR_DB_HINTS[type] || null
  })

  const typeHint = computed(() => {
    if (!formData.vectorDbType || !currentHint.value) return null
    return currentHint.value
  })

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

  // 表单验证规则（本地向量无需 host/port）
  const rules = computed<FormRules>(() => {
    const baseRules: FormRules = {
      dbName: [{ required: true, message: '请输入配置名称', trigger: 'blur' }],
      vectorDbType: [{ required: true, message: '请选择向量库类型', trigger: 'change' }]
    }
    if (!isSimpleType.value) {
      baseRules.host = [{ required: true, message: '请输入主机地址', trigger: 'blur' }]
      baseRules.port = [{ required: true, message: '请输入端口', trigger: 'blur' }]
    }
    return baseRules
  })

  /** 表单内容，按向量库类型动态展示字段 */
  const items = computed(() => {
    const hint = currentHint.value
    const connectionItems = isSimpleType.value
      ? []
      : [
          {
            label: '主机地址',
            key: 'host',
            type: 'input',
            props: { placeholder: hint?.hostPlaceholder || '请输入主机地址' }
          },
          {
            label: '端口',
            key: 'port',
            type: 'input-number',
            props: {
              min: 1,
              max: 65535,
              step: 1,
              placeholder: hint ? `默认 ${hint.defaultPort}` : '请输入端口'
            }
          },
          {
            label: '用户名',
            key: 'username',
            type: 'input',
            props: { placeholder: hint?.usernamePlaceholder || '可选' }
          },
          {
            label: '密码',
            key: 'password',
            type: 'input',
            props: {
              type: 'password',
              showPassword: true,
              placeholder: hint?.passwordPlaceholder || '可选'
            }
          }
        ]

    return [
      {
        label: '向量库类型',
        key: 'vectorDbType',
        type: 'select',
        props: {
          options: vectorDbTypeDict.getAll(),
          placeholder: '请选择向量数据库类型'
        }
      },
      {
        label: '配置名称',
        key: 'dbName',
        type: 'input',
        props: { placeholder: '请输入向量库配置名称，便于识别' }
      },
      ...connectionItems,
      {
        label: hint
          ? createLabelTooltip(hint.databaseNameLabel, hint.databaseNameTooltip)
          : '库/索引名',
        key: 'databaseName',
        type: 'input',
        props: { placeholder: hint?.databaseNamePlaceholder || '请输入' }
      },
      ...(hint?.collectionNameLabel
        ? [
            {
              label: createLabelTooltip(hint.collectionNameLabel, hint.collectionNameTooltip || ''),
              key: 'collectionName',
              type: 'input',
              props: { placeholder: hint.collectionNamePlaceholder || '可选' }
            }
          ]
        : []),
      ...(isSimpleType.value
        ? []
        : [
            {
              label: createLabelTooltip(
                '向量维度',
                '需与向量模型输出维度一致，留空则使用默认值 1536'
              ),
              key: 'embeddingDimension',
              type: 'input-number',
              props: { min: 1, step: 1, placeholder: '如 1536、1024' }
            }
          ]),
      {
        label: '描述',
        key: 'remark',
        span: 24,
        type: 'input',
        props: { type: 'textarea', placeholder: '请输入描述信息' }
      }
    ]
  })

  /** 切换向量库类型时填充默认端口，本地向量清空连接字段 */
  const applyTypeDefaults = () => {
    const hint = currentHint.value
    if (!hint || isInitializing.value) return
    if (isSimpleType.value) {
      formData.host = 'local'
      formData.port = undefined
      formData.username = ''
      formData.password = ''
      formData.collectionName = ''
      formData.embeddingDimension = undefined
      return
    }
    if (props.type === 'add' || !formData.port) {
      formData.port = hint.defaultPort
    }
  }

  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.dataId
    if (!isEdit) {
      Object.assign(formData, initFormDataParam)
      applyTypeDefaults()
      return
    }
    isInitializing.value = true
    fetchGetAiVectorDbDetail(props.dataId).then((res) => {
      Object.assign(formData, res)
      isInitializing.value = false
    })
  }

  watch(
    () => formData.vectorDbType,
    () => {
      applyTypeDefaults()
    }
  )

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

  /** 本地向量提交前规范化字段，满足数据库 host 非空约束 */
  const normalizeSubmitData = (): AiVectorDbFormData => {
    const submitData = { ...formData }
    if (submitData.vectorDbType === 'SIMPLE') {
      submitData.host = submitData.host || 'local'
      submitData.port = undefined
      submitData.username = ''
      submitData.password = ''
      submitData.collectionName = ''
      submitData.embeddingDimension = undefined
    }
    return submitData
  }

  /**
   * 提交表单
   * 验证通过后触发提交事件
   */
  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (valid) {
        const submitData = normalizeSubmitData()
        if (dialogType.value !== 'add' && submitData.id) {
          await fetchPostAiVectorDbEdit(submitData)
        } else {
          await fetchPostAiVectorDbSubmit(submitData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
