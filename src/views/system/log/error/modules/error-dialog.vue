<template>
  <ElDialog v-model="dialogVisible" title="错误日志详情" width="60%" align-center>
    <ArtForm
      v-model="formData"
      label-width="110px"
      :span="12"
      ref="formRef"
      :items="items"
      disabled
      :show-reset="false"
      :show-submit="false"
    >
    </ArtForm>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance } from 'element-plus'
  import { fetchGetErrorLogDetail } from '@/api/system/log/error'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'

  const httpMethodDict = useDict('httpMethod')

  interface Props {
    visible: boolean
    dataId: string
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
  }
  const props = defineProps<Props>()
  const emit = defineEmits<Emits>()

  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  const formRef = ref<FormInstance>()
  const formData = reactive({})

  const items = computed(() => [
    {
      label: '异常类名',
      key: 'exceptionName',
      type: 'input',
      span: 24
    },
    {
      label: '异常消息',
      key: 'exceptionMessage',
      type: 'input',
      span: 24,
      props: { type: 'textarea' }
    },
    {
      label: '服务名称',
      key: 'serviceName',
      type: 'input'
    },
    {
      label: '服务器地址',
      key: 'serverIp',
      type: 'input'
    },
    {
      label: '环境',
      key: 'env',
      type: 'input'
    },
    {
      label: '客户端IP',
      key: 'remoteIp',
      type: 'input'
    },
    {
      label: '请求地址',
      key: 'requestUrl',
      type: 'input'
    },
    {
      label: '请求方式',
      key: 'requestType',
      type: 'select',
      props: { options: httpMethodDict.getAll() }
    },
    {
      label: '用户代理',
      key: 'userAgent',
      type: 'input',
      span: 24
    },
    {
      label: '发生时间',
      key: 'createTime',
      type: 'input'
    },
    {
      label: '堆栈信息',
      key: 'stackTrace',
      type: 'input',
      span: 24,
      props: { type: 'textarea', rows: 12 }
    }
  ])

  const initFormData = () => {
    fetchGetErrorLogDetail(props.dataId).then((res) => {
      Object.assign(formData, res)
    })
  }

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
</script>
