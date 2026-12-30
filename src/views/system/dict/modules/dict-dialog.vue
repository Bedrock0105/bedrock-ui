<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dataId ? '编辑字典' : '添加字典'"
    width="800px"
    align-center
  >
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="字典编号" prop="dictCode">
            <ElInput
              :disabled="dictCode ? true : false"
              v-model="formData.dictCode"
              placeholder="请输入字典编号"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="字典标签" prop="dictLabel">
            <ElInput v-model="formData.dictLabel" placeholder="请输入字典标签" /> </ElFormItem
        ></ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="字典值" prop="dictValue">
            <ElInput v-model="formData.dictValue" placeholder="请输入字典值" /> </ElFormItem
        ></ElCol>
        <ElCol :span="12">
          <ElFormItem label="字典备注" prop="remark">
            <ElInput type="textarea" v-model="formData.remark" placeholder="请输入字典备注" />
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="字典排序" prop="sort">
            <ElInputNumber
              v-model="formData.sort"
              style="width: 100%"
              :min="0"
              controls-position="right"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="标签类型" prop="tagType">
            <ElSelect v-model="formData.tagType">
              <ElOption
                v-for="value in dictTagTypeDict.getFormOptions(formData.tagType)"
                :key="value.key"
                :label="value.label"
                :value="value.value"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem prop="status">
            <template #label>
              <component
                :is="
                  createLabelTooltip(
                    '状态',
                    '启用：新增可选，历史回显正常\n封存：新增不可选，历史回显仍显示标签\n禁用：新增不可选，历史回显也不翻译标签'
                  )
                "
              />
            </template>
            <ElSelect v-model="formData.status" style="width: 100%">
              <ElOption
                v-for="item in dictItemStatusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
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
  import { fetchPostDictSubmit, fetchPostDictEdit, fetchGetDictDetail } from '@/api/system/dict'
  import { useDict } from '@/utils'
  import { createLabelTooltip } from '@/utils/form'
  //字典相关
  const dictTagTypeDict = useDict('dictTagType')
  /** 字典项三态（仅字典管理使用，不复用通用 status 字典） */
  const dictItemStatusOptions = [
    { label: '启用', value: 1 },
    { label: '封存', value: 2 },
    { label: '禁用', value: 0 }
  ]
  /**
   * 类型声明
   */

  type DictFormData = Api.DictManage.DictFormData
  interface Props {
    dataId?: string
    parentId?: string
    visible: boolean
    dictCode?: string
  }
  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit', value?: string): void
  }

  const props = withDefaults(defineProps<Props>(), { parentId: '0', dictCode: '' })
  const emit = defineEmits<Emits>()
  const dialogVisible = computed({
    get() {
      return props.visible
    },
    set(value: boolean) {
      emit('update:visible', value)
    }
  })
  const initFormDataParam: DictFormData = markRaw({
    id: '',
    dictCode: '',
    dictLabel: '',
    tagType: 'info',
    dictValue: '',
    parentId: '',
    sort: 0,
    status: 1,
    remark: ''
  })

  const formData = reactive({ ...initFormDataParam })
  // 表单验证规则
  const rules: FormRules = {
    dictCode: [{ required: true, message: '请输入字典编号', trigger: 'blur' }],
    dictLabel: [{ required: true, message: '请输入字典标签', trigger: 'blur' }],
    dictValue: [{ required: true, message: '请输入字典值', trigger: 'blur' }]
  }
  /**
   * 查看详情
   */
  const initFormData = async () => {
    Object.assign(formData, initFormDataParam)
    if (props.dictCode) {
      formData.dictCode = props.dictCode
      initFormDataParam.dictCode = props.dictCode
    }
    if (!props.dataId) {
      formData.parentId = props.parentId
      return
    }
    const detail = await fetchGetDictDetail(props.dataId)
    Object.assign(formData, detail)
  }
  /**
   * 监听对话框状态变化
   * 当对话框打开时初始化表单数据并清除验证状态
   */
  watch(
    () => [props.visible, props.dataId],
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
          if (formData.id) {
            await fetchPostDictEdit(formData)
          } else {
            await fetchPostDictSubmit(formData)
          }
          ElMessage.success(formData.id ? '更新成功' : '添加成功')
          dialogVisible.value = false
          emit('submit', formData.parentId)
        } finally {
          saveLoading.value = false
        }
      }
    })
  }
</script>
