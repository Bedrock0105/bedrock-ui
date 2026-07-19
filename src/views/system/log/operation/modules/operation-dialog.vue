<template>
  <ElDialog v-model="dialogVisible" title="查看详情" width="60%" align-center>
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
  import { fetchGetOperationDetail } from '@/api/system/log/operation'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'
  //字典相关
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

  // 对话框显示控制
  const dialogVisible = computed({
    get: () => props.visible,
    set: (value) => emit('update:visible', value)
  })

  // 表单实例
  const formRef = ref<FormInstance>()

  // 表单数据
  const formData = reactive({})
  /**表单内容 */
  const items = computed(() => [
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
      label: '环境',
      key: 'env',
      type: 'input'
    },
    {
      label: '执行时间(毫秒)',
      key: 'duration',
      type: 'input'
    },
    {
      label: '操作人',
      key: 'userName',
      type: 'input',
      props: { placeholder: '请输入用户姓名' }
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
    },
    {
      label: '用户代理',
      key: 'userAgent',
      type: 'input'
    },
    {
      label: '类名.方法名',
      key: 'method',
      type: 'input'
    },
    {
      label: '请求时间',
      key: 'createTime',
      type: 'input'
    },
    {
      label: '日志内容',
      key: 'action',
      type: 'input',
      span: 24,
      props: { type: 'textarea' }
    },
    {
      label: '其他信息',
      key: 'extra',
      type: 'input',
      span: 24,
      props: { type: 'textarea' }
    },
    {
      label: '请求参数',
      key: 'requestParam',
      type: 'input',
      span: 24,
      props: { type: 'textarea' }
    }
  ])
  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = () => {
    fetchGetOperationDetail(props.dataId).then((res) => {
      Object.assign(formData, res)
    })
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
</script>
