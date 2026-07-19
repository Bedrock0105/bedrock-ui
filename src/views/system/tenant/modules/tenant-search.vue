<template>
  <ArtSearchBar
    ref="searchBarRef"
    v-model="formData"
    :items="formItems"
    :rules="rules"
    :span="8"
    labelWidth="100px"
    @reset="handleReset"
    @search="handleSearch"
  >
  </ArtSearchBar>
</template>

<script setup lang="ts">
  import { useDict } from '@/utils'
  //字典相关
  const statusDict = useDict('status')
  interface Props {
    modelValue: Record<string, any>
  }
  interface Emits {
    (e: 'update:modelValue', value: Record<string, any>): void
    (e: 'search', params: Record<string, any>): void
    (e: 'reset'): void
  }
  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  // 表单数据双向绑定
  const searchBarRef = ref()
  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  // 校验规则
  const rules = {
    // userName: [{ required: true, message: '请输入用户名', trigger: 'blur' }]
  }

  // 表单配置
  const formItems = computed(() => [
    {
      label: '租户ID',
      key: 'tenantId',
      type: 'input',
      placeholder: '请输入用户名',
      clearable: true
    },
    {
      label: '企业名称',
      key: 'tenantName',
      type: 'input',
      props: { placeholder: '请输入企业名称' }
    },
    {
      label: '状态',
      key: 'status',
      type: 'select',
      props: {
        placeholder: '请选择状态',
        options: statusDict.getAll()
      }
    },
    {
      label: '联系人姓名',
      key: 'contactPerson',
      type: 'input',
      props: { placeholder: '请输入联系人姓名' }
    },
    {
      label: '联系人手机号',
      key: 'contactPhone',
      type: 'input',
      props: { placeholder: '请输入联系人手机号', maxlength: 11 }
    },
    {
      label: '联系人邮箱',
      key: 'contactEmail',
      type: 'input',
      props: { placeholder: '请输入联系人邮箱' }
    }
  ])

  // 事件
  function handleReset() {
    emit('reset')
  }

  async function handleSearch() {
    await searchBarRef.value.validate()
    emit('search', formData.value)
  }
</script>
