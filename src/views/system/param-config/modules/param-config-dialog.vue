<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加配置' : '编辑配置'"
    width="50%"
    align-center
  >
    <ArtForm
      v-model="formData"
      label-width="100px"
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
    fetchGetParamConfigDetail,
    fetchPostParamConfigSubmit,
    fetchPostParamConfigEdit
  } from '@/api/system/param-config'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtForm from '@/components/core/forms/art-form/index.vue'

  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }
  type ParamConfigFormData = Api.ParamConfigManage.ParamConfigFormData

  const initFormDataParam: ParamConfigFormData = markRaw({
    id: '',
    configKey: '',
    configValue: '',
    configName: '',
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
    configKey: [{ required: true, message: '请输入参数KEY', trigger: 'blur' }],
    configValue: [{ required: true, message: '请输入参数值', trigger: 'blur' }]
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
      label: '参数KEY',
      key: 'configKey',
      type: 'input',
      placeholder: '请输入参数KEY'
    },
    {
      label: '参数值',
      key: 'configValue',
      type: 'input',
      placeholder: '请输入参数值'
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
    fetchGetParamConfigDetail(props.dataId).then((res) => {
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
          await fetchPostParamConfigEdit(formData)
        } else {
          await fetchPostParamConfigSubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
