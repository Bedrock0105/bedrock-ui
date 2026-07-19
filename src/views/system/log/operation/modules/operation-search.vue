<template>
  <ArtSearchBar
    :span="8"
    :isExpand="true"
    ref="searchBarRef"
    label-width="140px"
    v-model="formData"
    :items="formItems"
    :rules="rules"
    @reset="handleReset"
    @search="handleSearch"
  >
  </ArtSearchBar>
</template>

<script setup lang="ts">
  import { useDict } from '@/utils'
  //字典相关
  const httpMethodDict = useDict('httpMethod')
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
      label: '创建日期',
      key: 'daterange',
      type: 'datetime',
      props: {
        style: { width: '100%' },
        placeholder: '请选择日期范围',
        type: 'datetimerange',
        rangeSeparator: '至',
        startPlaceholder: '开始日期',
        endPlaceholder: '结束日期',
        valueFormat: 'YYYY-MM-DD HH:mm:ss',
        shortcuts: [
          { text: '今日', value: [new Date(), new Date()] },
          { text: '最近一周', value: [new Date(Date.now() - 604800000), new Date()] },
          { text: '最近一个月', value: [new Date(Date.now() - 2592000000), new Date()] }
        ]
      }
    },
    {
      label: '日志类型',
      key: 'type',
      type: 'input',
      placeholder: '请输入日志类型',
      clearable: true
    },
    {
      label: '日志子类型',
      key: 'subType',
      type: 'input',
      props: { placeholder: '请输入日志子类型' }
    },
    {
      label: '用户姓名',
      key: 'userName',
      type: 'input',
      props: { placeholder: '请输入用户姓名' }
    },
    {
      label: '服务名称',
      key: 'serviceName',
      type: 'input',
      placeholder: '请输入服务名称'
    },
    {
      label: '服务器地址',
      key: 'serverIp',
      type: 'input',
      placeholder: '请输入服务器地址'
    },
    {
      label: '操作IP地址',
      key: 'remoteIp',
      type: 'input',
      placeholder: '请输入操作IP地址'
    },
    {
      label: '请求地址',
      key: 'requestUrl',
      type: 'input',
      placeholder: '请输入请求地址'
    },
    {
      label: '请求方式',
      key: 'requestType',
      type: 'select',
      props: { options: httpMethodDict.getAll(), placeholder: '请选择请求方式' }
    }
  ])

  // 事件
  function handleReset() {
    emit('reset')
  }

  async function handleSearch() {
    emit('search', formData.value)
  }
</script>
