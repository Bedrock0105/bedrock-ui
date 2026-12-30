<template>
  <ElDialog
    v-model="dialogVisible"
    :title="permissionApiId ? '编辑权限' : '添加权限'"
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
          <ElFormItem label="权限标识" prop="permission">
            <ElInput v-model="formData.permission" placeholder="请输入权限标识" /> </ElFormItem
        ></ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="接口路径" prop="path">
            <ElInput v-model="formData.path" placeholder="请输入接口路径" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="请求方式" prop="method">
            <ElSelect v-model="formData.method">
              <ElOption
                v-for="value in httpMethodDict.getFormOptions(formData.method)"
                :key="value.id"
                :label="value.label"
                :value="value.value"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="权限备注" prop="remark">
            <ElInput type="textarea" v-model="formData.remark" placeholder="请输入权限备注" />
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
    fetchPostApiPermissionSubmit,
    fetchPostApiPermissionEdit,
    fetchGetApiPermissiontDetail
  } from '@/api/system/permission-api'
  //字典相关
  const httpMethodDict = useDict('httpMethod')
  /**
   * 类型声明
   */
  type ApiPermissionFormData = Api.ApiPermission.ApiPermissionFormData
  interface Props {
    menuId: string
    permissionApiId?: string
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
  const initFromData: ApiPermissionFormData = {
    id: '',
    menuId: '',
    name: '',
    permission: '',
    path: '',
    method: 'GET',
    remark: ''
  }

  const formData = reactive({ ...initFromData })
  // 表单验证规则
  const rules: FormRules = {
    name: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
    permission: [{ required: true, message: '请输入权限标识', trigger: 'blur' }],
    method: [{ required: true, message: '请选择请求方式', trigger: 'blur' }],
    path: [{ required: true, message: '请输入接口路径', trigger: 'blur' }]
  }
  /**
   * 查看详情
   */
  const initFormData = async () => {
    if (!props.permissionApiId) {
      Object.assign(formData, initFromData)
      return
    }
    const detail = await fetchGetApiPermissiontDetail(props.permissionApiId)
    Object.assign(formData, detail)
  }
  /**
   * 监听对话框状态变化
   * 当对话框打开时初始化表单数据并清除验证状态
   */
  watch(
    () => [props.visible, props.permissionApiId],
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
            await fetchPostApiPermissionEdit(formData)
          } else {
            await fetchPostApiPermissionSubmit(formData)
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
