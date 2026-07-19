<template>
  <ElDialog v-model="dialogVisible" title="手动数据集" width="420px" align-center>
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="90px">
      <ElFormItem label="文档标题" prop="docTitle">
        <ElInput v-model="formData.docTitle" placeholder="请输入文档标题" />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ArtButtonDebounce type="primary" @click="handleSubmit">确定</ArtButtonDebounce>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  /** 手动录入弹窗：创建空文档（手动数据集） */
  import type { FormInstance, FormRules } from 'element-plus'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import { fetchPostAiKnowledgeDocCreate } from '@/api/ai/ai-knowledge-doc'

  interface Props {
    visible: boolean
    knowledgeId: string
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit', docId?: string): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const formRef = ref<FormInstance>()
  /** 表单数据：文档标题 */
  const formData = reactive({ docTitle: '' })

  const rules: FormRules = {
    docTitle: [{ required: true, message: '请输入文档标题', trigger: 'blur' }]
  }

  watch(
    () => props.visible,
    (visible) => {
      if (visible) {
        formData.docTitle = ''
        nextTick(() => formRef.value?.clearValidate())
      }
    }
  )

  /** 提交手动创建文档 */
  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      await fetchPostAiKnowledgeDocCreate({
        knowledgeId: props.knowledgeId,
        docTitle: formData.docTitle
      })
      ElMessage.success('创建成功')
      dialogVisible.value = false
      emit('submit')
    })
  }
</script>
