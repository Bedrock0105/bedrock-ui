<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加授权' : '编辑授权'"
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
  import {
    fetchGetClientDetail,
    fetchPostClientSubmit,
    fetchPostClientEdit
  } from '@/api/system/client'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  import { useDict } from '@/utils'

  //字典相关
  const authorizedGrantTypesDict = useDict('authorizedGrantTypes')
  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }
  type ClientFormData = Api.ClientManage.ClientFormData & { authorizedGrantTypesList: string[] }

  const initFormDataParam: ClientFormData = markRaw({
    id: '',
    clientId: '',
    resourceIds: '',
    clientSecret: '',
    scope: 'all',
    authorizedGrantTypes: '',
    registeredRedirectUri: '',
    accessTokenValidity: 0,
    refreshTokenValidity: 0,
    additionalInformation: '',
    authorizedGrantTypesList: [],
    autoApprove: '',
    remark: ''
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

  // 表单数据
  const formData = reactive({ ...initFormDataParam })
  // 表单验证规则
  const rules: FormRules = {
    clientId: [{ required: true, message: '请输入客户端ID', trigger: 'blur' }],
    clientSecret: [{ required: true, message: '请输入客户端密钥', trigger: 'blur' }],
    accessTokenValidity: [{ required: true, message: '请输入TOKEN有效期', trigger: 'blur' }],
    authorizedGrantTypesList: [{ required: true, message: '请选择授权类型', trigger: 'blur' }]
  }
  /**表单内容 */
  const items = computed(() => [
    {
      label: '客户端ID',
      key: 'clientId',
      type: 'input',
      placeholder: '请输入客户端ID'
    },
    {
      label: '客户端密钥',
      key: 'clientSecret',
      type: 'input',
      placeholder: '请输入客户端密钥'
    },
    {
      label: '授权类型',
      key: 'authorizedGrantTypesList',
      span: 24,
      type: 'checkboxgroup',
      props: {
        options: authorizedGrantTypesDict.getFormOptions(formData.authorizedGrantTypesList),
        placeholder: '请选择授权类型'
      }
    },
    // {
    //   label: '资源ID',
    //   key: 'resourceIds',
    //   type: 'input',
    //   placeholder: '请输入资源ID,多个用逗号分隔'
    // },

    {
      label: 'TOKEN有效期',
      key: 'accessTokenValidity',
      type: 'number',
      slots: {
        suffix: () => h('span', { style: 'color: #909399; font-size: 12px' }, '秒')
      },
      props: {
        placeholder: 'access_token有效期秒',
        min: 100,
        style: { width: '100%' },
        controlsPosition: 'right'
      }
    },
    {
      label: 'TOKEN刷新有效期',
      key: 'refreshTokenValidity',
      type: 'number',
      slots: {
        suffix: () => h('span', { style: 'color: #909399; font-size: 12px' }, '秒')
      },
      props: {
        placeholder: 'refresh_token有效期秒',
        min: 100,
        style: { width: '100%' },
        controlsPosition: 'right'
      }
    },
    {
      label: '权限范围',
      key: 'scope',
      type: 'input',
      props: { placeholder: '请输入权限范围,多个用空格分隔，如read write' }
    },
    {
      label: '重定向URI',
      key: 'registeredRedirectUri',
      type: 'input',
      props: { placeholder: '请输入重定向URI,多个用逗号分隔）' }
    },

    // {
    //   label: '不需要确定的鉴权',
    //   key: 'autoApprove',
    //   type: 'input',
    //   props: { placeholder: '不需要确定的鉴权' }
    // },
    {
      label: '额外信息',
      key: 'additionalInformation',
      span: 24,
      type: 'input',
      props: { type: 'textarea', placeholder: '请输入额外信息,通常存储JSON格式的扩展配置' }
    },
    {
      label: '描述',
      key: 'remark',
      span: 24,
      type: 'input',
      props: { type: 'textarea', placeholder: '请输入描述' }
    }
  ])
  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.dataId
    if (!isEdit) {
      Object.assign(formData, initFormDataParam)
      return
    }
    fetchGetClientDetail(props.dataId).then((res) => {
      Object.assign(formData, res)
      formData.authorizedGrantTypesList = res.authorizedGrantTypes.split(',')
    })
  }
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
    await formRef.value.validate(async (valid) => {
      if (valid) {
        formData.authorizedGrantTypes = formData.authorizedGrantTypesList.join(',')
        if (dialogType.value !== 'add' && formData.id) {
          await fetchPostClientEdit(formData)
        } else {
          await fetchPostClientSubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
