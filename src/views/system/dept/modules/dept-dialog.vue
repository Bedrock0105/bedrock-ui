<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加部门' : '编辑部门'"
    width="50%"
    align-center
  >
    <ArtForm
      v-model="formData"
      label-width="100px"
      :span="24"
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
  import { fetchGetDeptDtail, fetchPostDeptSubmit, fetchPostDeptEdit } from '@/api/system/dept'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'

  //字典相关
  const deptCategoryDict = useDict('deptCategory')
  interface Props {
    visible: boolean
    dataId?: string
    parentId?: string
    dialogType: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }
  type DeptFormData = Api.DeptManage.DeptFormData

  const initFormDataParam: DeptFormData = markRaw({
    id: '',
    parentId: '0',
    deptCode: '',
    category: undefined,
    deptName: '',
    sort: 0,
    remark: ''
  })

  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  // 对话框显示控制
  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const dialogType = computed(() => props.dialogType)

  // 表单实例
  const formRef = ref<FormInstance>()

  // 表单数据
  const formData = reactive({ ...initFormDataParam })
  // 表单验证规则
  const rules: FormRules = {
    deptName: [
      { required: true, message: '请输入部门名称', trigger: 'blur' },
      { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
    ],
    category: [{ required: true, message: '请选择部门分类', trigger: 'blur' }],
    remark: [{ required: true, message: '请输入部门描述', trigger: 'blur' }]
  }
  /**表单内容 */
  const items = computed(() => [
    {
      label: '部门名称',
      key: 'deptName',
      type: 'input',
      placeholder: '请输入部门名称'
    },
    {
      label: '部门编号',
      key: 'deptCode',
      type: 'input',
      placeholder: '请输入部门编号'
    },
    {
      label: '部门类型',
      key: 'category',
      span: 12,
      type: 'select',
      props: {
        options: deptCategoryDict.getFormOptions(formData.category),
        placeholder: '请选择部门类型'
      }
    },
    {
      label: '排序',
      key: 'sort',
      span: 12,
      type: 'number',
      props: {
        min: 0,
        style: { width: '100%' },
        controlsPosition: 'right'
      }
    },
    {
      label: '部门描述',
      key: 'remark',
      type: 'input',
      props: { type: 'textarea', placeholder: '请输入部门描述' }
    }
  ])
  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = () => {
    const isEdit = props.dialogType === 'edit' && props.dataId
    if (!isEdit) {
      Object.assign(formData, initFormDataParam)
      return
    }
    fetchGetDeptDtail(props.dataId).then((res) => {
      Object.assign(formData, res)
    })
  }
  /**
   * 监听对话框状态变化
   * 当对话框打开时初始化表单数据并清除验证状态
   */
  watch(
    () => [props.visible, props.dialogType, props.dataId],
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
          await fetchPostDeptEdit(formData)
        } else {
          formData.parentId = props.parentId ?? '0'
          await fetchPostDeptSubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
