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

  const formData = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val)
  })

  const rules = {}

  const formItems = computed(() => [
    {
      label: '请求时间',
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
      label: '异常类名',
      key: 'exceptionName',
      type: 'input',
      props: { placeholder: '请输入异常类名', clearable: true }
    },
    {
      label: '异常消息',
      key: 'exceptionMessage',
      type: 'input',
      props: { placeholder: '请输入异常消息', clearable: true }
    },
    {
      label: '服务名称',
      key: 'serviceName',
      type: 'input',
      props: { placeholder: '请输入服务名称' }
    },
    {
      label: '服务器地址',
      key: 'serverIp',
      type: 'input',
      props: { placeholder: '请输入服务器地址' }
    },
    {
      label: '客户端IP',
      key: 'remoteIp',
      type: 'input',
      props: { placeholder: '请输入客户端IP' }
    },
    {
      label: '请求地址',
      key: 'requestUrl',
      type: 'input',
      props: { placeholder: '请输入请求地址' }
    },
    {
      label: '请求方式',
      key: 'requestType',
      type: 'select',
      props: { options: httpMethodDict.getAll(), placeholder: '请选择请求方式', clearable: true }
    },
    {
      label: '环境',
      key: 'env',
      type: 'input',
      props: { placeholder: '请输入环境' }
    }
  ])

  function handleReset() {
    emit('reset')
  }

  async function handleSearch() {
    emit('search', formData.value)
  }
</script>
