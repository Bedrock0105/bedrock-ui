<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加知识库' : '编辑知识库'"
    width="52%"
    align-center
  >
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="100px">
      <ElFormItem label="知识库名称" prop="knowledgeName">
        <ElInput v-model="formData.knowledgeName" placeholder="请输入知识库名称" />
      </ElFormItem>
      <ElFormItem label="知识库描述" prop="remark">
        <ElInput
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入知识库描述"
        />
      </ElFormItem>
      <ElFormItem label="向量模型" prop="embeddingModelId">
        <ElSelect
          v-model="formData.embeddingModelId"
          placeholder="请选择向量模型"
          clearable
          filterable
          class="w-full"
        >
          <ElOption
            v-for="item in embeddingModelOptions"
            :key="item.id"
            :label="item.modelName"
            :value="item.id"
          />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="向量库" prop="vectorDbId">
        <ElSelect
          v-model="formData.vectorDbId"
          placeholder="请选择向量库"
          clearable
          filterable
          class="w-full"
        >
          <ElOption
            v-for="item in vectorDbOptions"
            :key="item.id"
            :label="item.dbName"
            :value="item.id"
          />
        </ElSelect>
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ArtButtonDebounce :disabled="!canTestConnection" @click="handleTestConnection">
        测试连接
      </ArtButtonDebounce>
      <ArtButtonDebounce type="primary" @click="handleSubmit">提交</ArtButtonDebounce>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import {
    fetchGetAiKnowledgeDetail,
    fetchPostAiKnowledgeEdit,
    fetchPostAiKnowledgeSubmit,
    fetchTestAiKnowledgeVectorStore
  } from '@/api/ai/ai-knowledge'
  import { fetchGetAiModelSelectList } from '@/api/ai/ai-model'
  import { fetchGetAiVectorDbSelectList } from '@/api/ai/ai-vector-db'

  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  type AiKnowledgeFormData = Api.AiKnowledgeManage.AiKnowledgeFormData

  const initFormDataParam: AiKnowledgeFormData = markRaw({
    id: '',
    knowledgeName: '',
    remark: '',
    embeddingModelId: '',
    vectorDbId: ''
  })

  /** 向量模型选项（类型 EMBEDDING） */
  const embeddingModelOptions = ref<Api.AiModelManage.AiModelListItem[]>([])
  /** 向量库选项 */
  const vectorDbOptions = ref<Api.AiVectorDbManage.AiVectorDbListItem[]>([])

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const dialogType = computed(() => props.type)
  const formRef = ref<FormInstance>()
  const formData = reactive({ ...initFormDataParam })

  const rules: FormRules = {
    knowledgeName: [{ required: true, message: '请输入知识库名称', trigger: 'blur' }],
    embeddingModelId: [{ required: true, message: '请选择向量模型', trigger: 'change' }],
    vectorDbId: [{ required: true, message: '请选择向量库', trigger: 'change' }]
  }

  /** 是否已选择向量模型与向量库，可用于测试连接 */
  const canTestConnection = computed(() =>
    Boolean(formData.embeddingModelId && formData.vectorDbId)
  )

  /** 加载向量模型与向量库下拉选项 */
  const loadOptions = async () => {
    const [models, stores] = await Promise.all([
      fetchGetAiModelSelectList({ status: 1, modelType: 'EMBEDDING' }),
      fetchGetAiVectorDbSelectList({ status: 1 })
    ])
    embeddingModelOptions.value = models
    vectorDbOptions.value = stores
  }

  /** 初始化表单数据 */
  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.dataId
    if (!isEdit) {
      Object.assign(formData, initFormDataParam)
      return
    }
    fetchGetAiKnowledgeDetail(props.dataId).then((res) => {
      Object.assign(formData, res)
    })
  }

  watch(
    () => [props.visible, props.type, props.dataId],
    ([visible]) => {
      if (visible) {
        loadOptions()
        initFormData()
        nextTick(() => formRef.value?.clearValidate())
      }
    },
    { immediate: true }
  )

  /** 测试向量模型与向量库连接 */
  const handleTestConnection = async () => {
    if (!canTestConnection.value) {
      ElMessage.warning('请先选择向量模型和向量库')
      return
    }
    await fetchTestAiKnowledgeVectorStore({
      modelId: formData.embeddingModelId,
      vectorDbId: formData.vectorDbId
    })
    ElMessage.success('连接成功')
  }
  /** 提交知识库表单 */
  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      if (dialogType.value !== 'add' && formData.id) {
        await fetchPostAiKnowledgeEdit(formData)
      } else {
        await fetchPostAiKnowledgeSubmit(formData)
      }
      ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
      dialogVisible.value = false
      emit('submit')
    })
  }
</script>
