<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '新增分片' : '编辑分片'"
    width="640px"
    align-center
  >
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <ElFormItem label="分片内容" prop="chunkContent">
        <ElInput
          v-model="formData.chunkContent"
          type="textarea"
          :rows="12"
          placeholder="请输入分片文本内容"
        />
      </ElFormItem>
    </ElForm>
    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ArtButtonDebounce type="primary" @click="handleSubmit">确定</ArtButtonDebounce>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  /** 分片新增/编辑弹窗 */
  import type { FormInstance, FormRules } from 'element-plus'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import {
    fetchPostAiKnowledgeChunkSubmit,
    fetchPutAiKnowledgeChunkEdit
  } from '@/api/ai/ai-knowledge-chunk'

  interface Props {
    visible: boolean
    docId: string
    type: 'add' | 'edit'
    chunk?: Api.AiKnowledgeChunkManage.AiKnowledgeChunkListItem | null
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const dialogType = computed(() => props.type)
  const formRef = ref<FormInstance>()
  /** 表单数据 */
  const formData = reactive({ id: '', docId: '', chunkContent: '' })

  const rules: FormRules = {
    chunkContent: [{ required: true, message: '请输入分片内容', trigger: 'blur' }]
  }

  watch(
    () => [props.visible, props.type, props.chunk],
    ([visible]) => {
      if (!visible) return
      formData.docId = props.docId
      if (props.type === 'edit' && props.chunk) {
        formData.id = props.chunk.id
        formData.chunkContent = props.chunk.chunkContent || ''
      } else {
        formData.id = ''
        formData.chunkContent = ''
      }
      nextTick(() => formRef.value?.clearValidate())
    }
  )

  /** 提交分片新增或编辑 */
  const handleSubmit = async () => {
    if (!formRef.value) return
    await formRef.value.validate(async (valid) => {
      if (!valid) return
      if (dialogType.value === 'edit' && formData.id) {
        await fetchPutAiKnowledgeChunkEdit(formData)
      } else {
        await fetchPostAiKnowledgeChunkSubmit({
          docId: formData.docId,
          chunkContent: formData.chunkContent
        })
      }
      ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
      dialogVisible.value = false
      emit('submit')
    })
  }
</script>
