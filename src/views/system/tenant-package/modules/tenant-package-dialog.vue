<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加租户套餐' : '编辑租户套餐'"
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
  import { formatMenuTitle } from '@/utils/router'
  import { ElTree } from 'element-plus'
  import { fetchGetMenuRouters } from '@/api/system/menu'
  import {
    fetchGetTenantPackageDetail,
    fetchPostTenantPackageSubmit,
    fetchPostTenantPackageEdit
  } from '@/api/system/tenant-package'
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
  type TenantPackageFormData = Api.TenantPackageManage.TenantPackageFormData
  type MeunListItem = Api.MeunManage.MeunListItem
  const initFormDataParam: TenantPackageFormData = markRaw({
    id: '',
    name: '',
    remark: '',
    menuIdList: []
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
  const treeRef = ref()
  // 表单数据
  const formData = reactive({ ...initFormDataParam })
  // 表单验证规则
  const rules: FormRules = {
    name: [{ required: true, message: '请输入套餐名称', trigger: 'blur' }],
    remark: [{ required: true, message: '请输入描述', trigger: 'blur' }],
    menuIdList: [{ required: true, message: '请选择菜单', trigger: 'blur' }]
  }
  /**表单内容 */
  const items = computed(() => [
    {
      label: '套餐名称',
      key: 'name',
      type: 'input',
      placeholder: '请输入套餐名称',
      span: 24
    },
    {
      label: '备注',
      key: 'remark',
      type: 'input',
      props: { type: 'textarea', placeholder: '请输入备注' },
      span: 24
    },
    {
      label: '菜单选择',
      key: 'menuIdList',
      span: 24,
      type: 'tree',
      render: () =>
        h(ElTree, {
          style: { border: '1px solid #e5e6e7', width: '100%' },
          ref: treeRef,
          data: processedMenuList.value,
          showCheckbox: true,
          nodeKey: 'id',
          props: {
            children: 'children',
            label: (data: any) => formatMenuTitle(data.menuName) || data.menuCode || ''
          }
        })
    }
  ])
  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.dataId
    treeRef.value?.setCheckedKeys([])
    if (!isEdit) {
      Object.assign(formData, initFormDataParam)
      return
    }
    fetchGetTenantPackageDetail(props.dataId).then((res) => {
      Object.assign(formData, res)
      if (res.menuIdList) {
        treeRef.value?.setCheckedKeys(res.menuIdList)
      }
    })
  }

  /**
   * 菜单树
   */
  const processedMenuList = ref<MeunListItem[]>([])
  // const defaultCheckedKeys = ref<string[]>([])
  /**
   * 挂载组件的时候获取菜单树
   */
  onMounted(() => {
    // 获取菜单树
    fetchGetMenuRouters().then((res) => {
      processedMenuList.value = res
    })
  })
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
    formData.menuIdList = treeRef.value?.getCheckedKeys()
    await formRef.value.validate(async (valid) => {
      if (valid) {
        if (dialogType.value !== 'add' && formData.id) {
          await fetchPostTenantPackageEdit(formData)
        } else {
          await fetchPostTenantPackageSubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
