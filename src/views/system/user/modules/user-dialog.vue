<template>
  <ElDialog
    v-model="dialogVisible"
    :title="dialogType === 'add' ? '添加用户' : '编辑用户'"
    width="50%"
    align-center
  >
    <ElForm ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <ElRow :gutter="20">
        <ElCol :span="24">
          <ElFormItem label="用户头像" prop="uploadUserAvatar">
            <ArtUpload
              ref="artUploadRef"
              v-model:file-list="formData.uploadUserAvatar"
              accept=".jpg,.jpeg,.png"
              listType="picture-card"
              :hide-upload-btn="true"
            />
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="dialogType === 'add' ? 12 : 24">
          <ElFormItem label="用户名" prop="username">
            <ElInput v-model="formData.username" placeholder="请输入用户名" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12" v-if="dialogType === 'add'">
          <ElFormItem label="密码" prop="password">
            <ElInput v-model="formData.password" placeholder="请输入密码" />
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="邮箱" prop="email">
            <ElInput v-model="formData.email" placeholder="请输入邮箱" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="手机号" prop="phone">
            <ElInput v-model="formData.phone" placeholder="请输入手机号" />
          </ElFormItem>
        </ElCol>
      </ElRow>

      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="昵称" prop="nickname">
            <ElInput v-model="formData.nickname" placeholder="请输入昵称" />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="性别" prop="sex">
            <ElSelect v-model="formData.sex">
              <ElOption
                v-for="value in sexDict.getFormOptions(formData.sex)"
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
          <ElFormItem label="角色" prop="roleIds">
            <ElSelect v-model="formData.roleIds" multiple>
              <ElOption
                v-for="role in roleList"
                :key="role.id"
                :value="role.id"
                :label="role.roleName"
              />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="部门" prop="deptId">
            <ElTreeSelect
              v-model="formData.deptId"
              :data="deptList"
              check-strictly
              :render-after-expand="false"
              :props="{ label: 'deptName' }"
              nodeKey="id"
            />
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElRow :gutter="20">
        <ElCol :span="12">
          <ElFormItem label="描述" prop="remark">
            <ElInput type="textarea" v-model="formData.remark" placeholder="请输入描述" />
          </ElFormItem>
        </ElCol>
      </ElRow>
    </ElForm>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ArtButtonDebounce type="primary" @click="handleSubmit">提交</ArtButtonDebounce>
      </div>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import type { FormInstance, FormRules } from 'element-plus'
  import { fetchGetRoleList } from '@/api/system/role'
  import { fetchGetDeptTree } from '@/api/system/dept'
  import CryptoJS from 'crypto-js'
  import { fetchGetUserDetail, fetchPostUserSubmit, fetchPostUserEdit } from '@/api/system/admin'
  import ArtButtonDebounce from '@/components/core/forms/art-button-debounce/index.vue'
  import type { UploadUserFile } from 'element-plus'
  import { useDict } from '@/utils'
  //字典相关
  const sexDict = useDict('sex')
  interface Props {
    visible: boolean
    type: string
    userId?: string
  }

  interface Emits {
    (e: 'update:visible', value: boolean): void
    (e: 'submit'): void
  }
  type UserListFormData = Api.UserManage.UserListFormData & {
    uploadUserAvatar: UploadUserFile[]
    deptId?: string
  }

  const initFormDataParam: UserListFormData = markRaw({
    id: '',
    avatar: '',
    username: '',
    password: '',
    nickname: '',
    phone: '',
    email: '',
    sex: 'M',
    roleIds: [],
    deptIds: [],
    remark: '',
    uploadUserAvatar: []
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
    email: [
      { required: true, message: '请输入邮箱', trigger: 'blur' },
      {
        pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        message: '请输入正确的邮箱格式',
        trigger: 'blur'
      }
    ],
    phone: [
      { required: true, message: '请输入手机号', trigger: 'blur' },
      { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
    ],

    sex: [{ required: true, message: '请选择性别', trigger: 'blur' }],
    uploadUserAvatar: [{ required: true, message: '请上传头像', trigger: 'blur' }],
    nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
    roleIds: [{ required: true, message: '请选择角色', trigger: 'blur' }],
    deptId: [{ required: true, message: '请选择部门', trigger: 'blur' }]
  }
  /**角色 */
  const roleList = ref<Api.RoleManage.RoleListItem[]>([])
  const deptList = ref<Api.DeptManage.DeptListItem[]>([])
  onMounted(async () => {
    roleList.value = await fetchGetRoleList({})
    deptList.value = await fetchGetDeptTree()
  })

  /**角色 */

  /**
   * 初始化表单数据
   * 根据对话框类型（新增/编辑）填充表单
   */
  const initFormData = () => {
    const isEdit = props.type === 'edit' && props.userId
    if (!isEdit) {
      Object.assign(formData, initFormDataParam)
      return
    }
    fetchGetUserDetail(props.userId).then((res) => {
      Object.assign(formData, res)
      formData.uploadUserAvatar = [
        { uid: Date.now(), url: res.avatar, name: res.avatar, status: 'success' }
      ]
      formData.roleIds = res.adminRole?.map((item) => item.roleId)
      formData.deptId = res.adminDept[0]?.deptId
    })
  }
  const artUploadRef = ref()
  /**
   * 监听对话框状态变化
   * 当对话框打开时初始化表单数据并清除验证状态
   */
  watch(
    () => [props.visible, props.type, props.userId],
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
        if (formData.uploadUserAvatar) {
          formData.avatar = formData.uploadUserAvatar[0].url as string
        }
        formData.deptIds = [formData.deptId as string]
        if (dialogType.value !== 'add' && formData.id) {
          await fetchPostUserEdit(formData)
        } else {
          const formDataRaw = toRaw(formData)
          formDataRaw.password = CryptoJS.MD5(formDataRaw.password).toString(CryptoJS.enc.Hex)
          await fetchPostUserSubmit(formDataRaw)
        }
        ElMessage.success(dialogType.value === 'add' ? '添加成功' : '更新成功')
        dialogVisible.value = false
        emit('submit')
      }
    })
  }
</script>
