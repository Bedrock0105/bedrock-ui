<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加租户' : '编辑租户'"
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
  import type { FormInstance, FormRules, UploadUserFile } from 'element-plus'
  import { ElIcon, ElTooltip } from 'element-plus'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { useDict } from '@/utils'
  import CryptoJS from 'crypto-js'
  import { fetchGetTenantPackageList } from '@/api/system/tenant-package'
  import {
    fetchGetTenantDetail,
    fetchPostTenantSubmit,
    fetchPostTenantEdit
  } from '@/api/system/tenant'
  import ArtForm from '@/components/core/forms/art-form/index.vue'
  const tenantIndustryDict = useDict('tenantIndustry')
  interface Props {
    visible: boolean
    dataId?: string
    type: 'add' | 'edit'
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }
  type TenantFormData = Api.TenantManage.TenantFormData & { uploadTenantLogo: UploadUserFile[] }

  type TeanntPackageListItem = Api.TenantPackageManage.TeanntPackageListItem
  const initFormDataParam: TenantFormData = markRaw({
    id: '',
    tenantId: '',
    tenantName: '',
    tenantShortName: '',
    tenantLogo: '',
    industry: '',
    businessDesc: '',
    contactPerson: '',
    contactPhone: '',
    contactEmail: '',
    contactAddress: '',
    packageId: '',
    dbInstanceId: '',
    tenantDomain: '',
    maxUserNum: 0,
    expireTime: '',
    remark: '',
    extConfig: '',
    uploadTenantLogo: []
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
    username: [
      { required: true, message: '请输入用户名', trigger: 'blur' },
      { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
    ],
    password: [
      { required: true, message: '请输入密码', trigger: 'blur' },
      {
        pattern: /^(?=.*\d)(?=.*[a-zA-Z])(?=.*[^\da-zA-Z\s])[^\s]{6,12}$/,
        message: '至少包含字母、数字、特殊字符，6,12位（不允许空格）',
        trigger: 'blur'
      }
    ],
    tenantName: [{ required: true, message: '请输入企业名称', trigger: 'blur' }],
    tenantShortName: [{ required: true, message: '请输入企业简称', trigger: 'blur' }],
    tenantLogo: [{ required: true, message: '请上传企业LOGO', trigger: 'blur' }],
    contactPerson: [{ required: true, message: '请输入联系人姓名', trigger: 'blur' }],
    contactPhone: [
      { required: true, message: '请输入联系人手机号', trigger: 'blur' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
    ],
    contactEmail: [
      { required: true, message: '请输入联系人邮箱', trigger: 'blur' },
      {
        pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        message: '请输入正确的邮箱格式',
        trigger: 'blur'
      }
    ],
    packageId: [{ required: true, message: '请选择租户套餐', trigger: 'blur' }]
  }
  /**表单内容 */
  const items = computed(() => [
    {
      label: '企业名称',
      key: 'tenantName',
      type: 'input',
      placeholder: '请输入企业名称'
    },
    {
      label: '企业简称',
      key: 'tenantShortName',
      type: 'input',
      placeholder: '请输入企业简称'
    },
    {
      label: '企业LOGO',
      key: 'tenantLogo',
      type: 'uploadfile',
      span: 24,
      props: {
        accept: '.png,.jpg,.jpeg',
        fileList: formData.uploadTenantLogo,
        'onUpdate:file-list': (fileList: any) => {
          formData.uploadTenantLogo = fileList
        },
        listType: 'picture-card',
        hideUploadBtn: true
      }
    },
    {
      label: '账号',
      key: 'username',
      type: 'input',
      hidden: dialogType.value !== 'add',
      placeholder: '请输入账号'
    },
    {
      label: '密码',
      key: 'password',
      type: 'input',
      hidden: dialogType.value !== 'add',
      placeholder: '请输入密码'
    },
    {
      label: '联系人姓名',
      key: 'contactPerson',
      type: 'input',
      placeholder: '请输入联系人姓名'
    },
    {
      label: '联系人手机号',
      key: 'contactPhone',
      type: 'input',
      placeholder: '请输入联系人手机号'
    },
    {
      label: '联系人邮箱',
      key: 'contactEmail',
      type: 'input',
      placeholder: '请输入联系人邮箱'
    },
    {
      label: '联系地址',
      key: 'contactAddress',
      type: 'input',
      placeholder: '请输入联系地址'
    },
    {
      label: '租户套餐',
      key: 'packageId',
      type: 'select',
      props: {
        placeholder: '请选择套餐ID',
        options: tenantPackageList.value,
        props: { label: 'name', value: 'id' }
      }
    },
    {
      label: '租户专属域名',
      key: 'tenantDomain',
      type: 'input',
      placeholder: '请输入租户专属域名'
    },
    {
      label: '所属行业',
      key: 'industry',
      type: 'select',
      props: {
        options: tenantIndustryDict.getAll(),
        placeholder: '请选择所属行业'
      }
    },

    {
      label: '过期时间',
      key: 'expireTime',
      type: 'datetime',
      props: {
        style: { width: '100%' },
        placeholder: '请选择日期',
        type: 'datetime',
        valueFormat: 'YYYY-MM-DD HH:mm:ss'
      }
    },
    {
      label: createLabelTooltip('最大用户数', '（0表示无限制）'),
      key: 'maxUserNum',
      type: 'number',
      props: { placeholder: '请输入最大用户数', controlsPosition: 'right' }
    },
    {
      label: createLabelTooltip('业务描述', '（租户核心业务简介）'),
      key: 'businessDesc',
      type: 'input',
      span: 24,
      props: { type: 'textarea', placeholder: '请输入业务描述 （租户核心业务简介）' }
    },
    {
      label: '扩展配置',
      key: 'extConfig',
      type: 'input',
      span: 24,
      props: {
        type: 'textarea',
        placeholder: '请输入扩展配置 （JSON格式，如 {"sms_enabled":true, "wechat_login":false}）'
      }
    },
    {
      label: '备注',
      key: 'remark',
      type: 'input',
      span: 24,
      props: { type: 'textarea', placeholder: '请输入备注' }
    }
  ])
  /**
   * 创建带 tooltip 的表单标签
   * @param label 标签文本
   * @param tooltip 提示文本
   * @returns 渲染函数
   */
  const createLabelTooltip = (label: string, tooltip: string) => {
    return () =>
      h('span', { class: 'flex items-center' }, [
        h('span', label),
        h(
          ElTooltip,
          {
            content: tooltip,
            placement: 'top'
          },
          () => h(ElIcon, { class: 'ml-0.5 cursor-help' }, () => h(QuestionFilled))
        )
      ])
  }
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
    fetchGetTenantDetail(props.dataId).then((res) => {
      Object.assign(formData, res)
      if (res.tenantLogo) {
        formData.uploadTenantLogo = [
          { uid: Date.now(), url: res.tenantLogo, name: res.tenantLogo, status: 'success' }
        ]
      }
    })
  }
  /**
   * 初始化表单数据
   */
  const tenantPackageList = ref<TeanntPackageListItem[]>()
  onMounted(() => {
    fetchGetTenantPackageList({}).then((res) => {
      tenantPackageList.value = res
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
    if (formData.uploadTenantLogo) {
      formData.tenantLogo = formData.uploadTenantLogo[0].url as string
    }
    await formRef.value.validate(async (valid) => {
      if (valid) {
        if (dialogType.value !== 'add' && formData.id) {
          await fetchPostTenantEdit(formData)
        } else {
          formData.password = CryptoJS.MD5(formData.password).toString(CryptoJS.enc.Hex)
          await fetchPostTenantSubmit(formData)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
