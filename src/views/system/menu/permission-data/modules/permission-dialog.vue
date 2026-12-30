<template>
  <ElDialog
    v-model="dialogVisible"
    :title="permissionDataId ? '编辑权限' : '添加权限'"
    width="800px"
    align-center
  >
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="权限名称" prop="name">
            <ElInput v-model="formData.name" placeholder="请输入权限名称" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="权限标识" prop="mapperId">
            <ElInput
              v-model="formData.mapperId"
              placeholder="com.bedrock.mapper.UserMapper.list"
            /> </ElFormItem
        ></ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="数据范围" prop="scopeType">
            <ElSelect v-model="formData.scopeType">
              <ElOption
                v-for="value in scopeType.getFormOptions(formData.scopeType)"
                :key="value.id"
                :label="value.label"
                :value="value.value"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="过滤列名" prop="scopeColumn">
            <ElInput v-model="formData.scopeColumn" placeholder="请输入过滤列名" />
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="字段名称" prop="scopeField">
            <ElInput
              v-model="formData.scopeField"
              placeholder="请输入字段名称 多个用逗号分隔"
            /> </ElFormItem
        ></ElCol>
        <ElCol :span="12">
          <ElFormItem label="权限备注" prop="remark">
            <ElInput type="textarea" v-model="formData.remark" placeholder="请输入权限备注" />
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="权限值" prop="scopeValue">
            <ElInput
              type="textarea"
              v-model="formData.scopeValue"
              placeholder="请输入自定义WHERE"
            />
          </ElFormItem>
        </ElCol>
      </ElRow>
    </ElForm>
    <template #footer>
      <ElButton @click="dialogVisible = false">取消</ElButton>
      <ElButton type="primary" @click="handleSubmit" :loading="saveLoading" :disabled="saveLoading"
        >提交</ElButton
      >
    </template>
  </ElDialog>
</template>
<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { useDict } from '@/utils'
  import {
    fetchPostDataPermissionSubmit,
    fetchPostDataPermissionEdit,
    fetchGetDataPermissiontDetail
  } from '@/api/system/permission-datascope'
  //字典相关
  const scopeType = useDict('scopeType')
  /**
   * 类型声明
   */
  type DataPermissionFormData = Api.DataPermission.DataPermissionFormData
  interface Props {
    menuId: string
    permissionDataId?: string
    visible: boolean
  }
  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }

  const props = withDefaults(defineProps<Props>(), { menuId: '0' })
  const emit = defineEmits<Emits>()
  const dialogVisible = computed({
    get() {
      return props.visible
    },
    set(value: boolean) {
      emit('update:visible', value)
    }
  })
  const initFromData: DataPermissionFormData = {
    id: '',
    menuId: '',
    name: '',
    mapperId: '',
    scopeType: '',
    scopeColumn: '*',
    scopeField: 'dept_id',
    scopeValue: '',
    remark: ''
  }

  const formData = reactive({ ...initFromData })
  // 表单验证规则
  const rules: FormRules = {
    name: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
    mapperId: [{ required: true, message: '请输入权限标识', trigger: 'blur' }],
    scopeType: [{ required: true, message: '请选择数据范围', trigger: 'blur' }],
    scopeColumn: [{ required: true, message: '请输入过滤列名', trigger: 'blur' }],
    scopeField: [{ required: true, message: '请输入查询字段', trigger: 'blur' }]
  }
  /**
   * 查看详情
   */
  const initFormData = async () => {
    if (!props.permissionDataId) {
      Object.assign(formData, initFromData)
      return
    }
    const detail = await fetchGetDataPermissiontDetail(props.permissionDataId)
    Object.assign(formData, detail)
  }
  /**
   * 监听对话框状态变化
   * 当对话框打开时初始化表单数据并清除验证状态
   */
  watch(
    () => [props.visible, props.permissionDataId],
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
  // 表单实例
  const formRef = ref<FormInstance>()
  /**
   *
   * 保存字典
   */
  const saveLoading = ref(false) // 保存请求的加载状态
  const handleSubmit = async () => {
    // 1. 若正在请求，直接返回（阻止重复点击）
    if (saveLoading.value) return

    if (!formRef.value) return

    await formRef.value.validate(async (valid: boolean) => {
      if (valid) {
        try {
          saveLoading.value = true
          formData.menuId = props.menuId
          if (formData.id) {
            await fetchPostDataPermissionEdit(formData)
          } else {
            await fetchPostDataPermissionSubmit(formData)
          }
          ElMessage.success(formData.id ? '更新成功' : '添加成功')
          dialogVisible.value = false
          emit('submit')
        } finally {
          saveLoading.value = false
        }
      }
    })
  }
</script>
