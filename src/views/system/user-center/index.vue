<!-- 个人中心页面 -->
<template>
  <div class="w-full h-full p-0 bg-transparent border-none shadow-none">
    <div class="relative flex-b mt-2.5 max-md:block max-md:mt-1">
      <div class="w-112 mr-5 max-md:w-full max-md:mr-0">
        <div class="art-card-sm relative p-9 pb-6 overflow-hidden text-center">
          <img class="absolute top-0 left-0 w-full h-50 object-cover" src="@imgs/user/bg.webp" />
          <img
            class="relative z-10 w-20 h-20 mt-30 mx-auto object-cover border-2 border-white rounded-full"
            :src="displayAvatar"
          />
          <h2 class="mt-5 text-xl font-normal">{{ userInfo.nickname || userInfo.username }}</h2>
          <p class="mt-2 text-sm text-g-500">@{{ userInfo.username }}</p>

          <div class="w-75 mx-auto mt-7.5 text-left">
            <div v-if="userInfo.email" class="mt-2.5">
              <ArtSvgIcon icon="ri:mail-line" class="text-g-700" />
              <span class="ml-2 text-sm">{{ userInfo.email }}</span>
            </div>
            <div v-if="userInfo.phone" class="mt-2.5">
              <ArtSvgIcon icon="ri:phone-line" class="text-g-700" />
              <span class="ml-2 text-sm">{{ userInfo.phone }}</span>
            </div>
            <div v-if="userInfo.sex" class="mt-2.5">
              <ArtSvgIcon icon="ri:user-3-line" class="text-g-700" />
              <span class="ml-2 text-sm">{{ sexDict.getLabel(userInfo.sex) }}</span>
            </div>
            <div v-if="userInfo.remark" class="mt-2.5">
              <ArtSvgIcon icon="ri:file-text-line" class="text-g-700" />
              <span class="ml-2 text-sm">{{ userInfo.remark }}</span>
            </div>
          </div>
        </div>
      </div>
      <div class="flex-1 overflow-hidden max-md:w-full max-md:mt-3.5">
        <div class="art-card-sm">
          <h1 class="p-4 text-xl font-normal border-b border-g-300">基本设置</h1>

          <ElForm
            :model="form"
            class="box-border p-5 [&>.el-row_.el-form-item]:w-[calc(50%-10px)] [&>.el-row_.el-input]:w-full [&>.el-row_.el-select]:w-full"
            ref="ruleFormRef"
            :rules="rules"
            label-width="86px"
            label-position="top"
          >
            <ElRow>
              <ElCol :span="24">
                <ElFormItem label="头像" prop="uploadUserAvatar">
                  <ArtUpload
                    v-model:file-list="form.uploadUserAvatar"
                    accept=".jpg,.jpeg,.png"
                    listType="picture-card"
                    :hide-upload-btn="true"
                    :disabled="!isEdit"
                  />
                </ElFormItem>
              </ElCol>
            </ElRow>

            <ElRow>
              <ElFormItem label="昵称" prop="nickname">
                <ElInput v-model="form.nickname" placeholder="请输入昵称" :disabled="!isEdit" />
              </ElFormItem>
              <ElFormItem label="性别" prop="sex" class="ml-5">
                <ElSelect v-model="form.sex" placeholder="请选择性别" :disabled="!isEdit">
                  <ElOption
                    v-for="item in sexDict.getAll()"
                    :key="item.key"
                    :label="item.label"
                    :value="item.value"
                  />
                </ElSelect>
              </ElFormItem>
            </ElRow>

            <ElRow>
              <ElFormItem label="手机号" prop="phone">
                <ElInput v-model="form.phone" placeholder="请输入手机号" :disabled="!isEdit" />
              </ElFormItem>
              <ElFormItem label="邮箱" prop="email" class="ml-5">
                <ElInput v-model="form.email" placeholder="请输入邮箱" :disabled="!isEdit" />
              </ElFormItem>
            </ElRow>

            <ElFormItem label="账号描述" prop="remark" class="h-32">
              <ElInput
                type="textarea"
                :rows="4"
                v-model="form.remark"
                placeholder="请输入账号描述"
                :disabled="!isEdit"
              />
            </ElFormItem>

            <div class="flex-c justify-end [&_.el-button]:!w-27.5">
              <ElButton type="primary" class="w-22.5" v-ripple @click="edit">
                {{ isEdit ? '保存' : '编辑' }}
              </ElButton>
            </div>
          </ElForm>
        </div>

        <div class="art-card-sm my-5">
          <h1 class="p-4 text-xl font-normal border-b border-g-300">更改密码</h1>

          <ElForm
            ref="ruleFormPwdRef"
            :model="pwdForm"
            :rules="rulesPwd"
            class="box-border p-5"
            label-width="86px"
            label-position="top"
          >
            <ElFormItem label="当前密码" prop="password">
              <ElInput
                v-model="pwdForm.password"
                type="password"
                :disabled="!isEditPwd"
                show-password
              />
            </ElFormItem>

            <ElFormItem label="新密码" prop="newPassword">
              <ElInput
                v-model="pwdForm.newPassword"
                type="password"
                :disabled="!isEditPwd"
                show-password
              />
            </ElFormItem>

            <ElFormItem label="确认新密码" prop="confirmPassword">
              <ElInput
                v-model="pwdForm.confirmPassword"
                type="password"
                :disabled="!isEditPwd"
                show-password
              />
            </ElFormItem>

            <div class="flex-c justify-end [&_.el-button]:!w-27.5">
              <ElButton type="primary" class="w-22.5" v-ripple @click="editPwd">
                {{ isEditPwd ? '保存' : '编辑' }}
              </ElButton>
            </div>
          </ElForm>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useUserStore } from '@/store/modules/user'
  import type { FormInstance, FormRules, UploadUserFile } from 'element-plus'
  import { fetchPostUserUpdatePassword, fetchPostUserUpdateProfile } from '@/api/system/admin'
  import { fetchGetUserInfo } from '@/api/auth'
  import { useDict } from '@/utils'
  import CryptoJS from 'crypto-js'

  defineOptions({ name: 'UserCenter' })

  const userStore = useUserStore()
  const userInfo = computed(() => userStore.getUserInfo)
  const sexDict = useDict('sex')

  const isEdit = ref(false)
  const isEditPwd = ref(false)
  const ruleFormRef = ref<FormInstance>()
  const ruleFormPwdRef = ref<FormInstance>()

  type ProfileForm = Api.UserManage.UserProfileFormData & {
    uploadUserAvatar: UploadUserFile[]
  }

  const form = reactive<ProfileForm>({
    avatar: '',
    nickname: '',
    email: '',
    phone: '',
    sex: '',
    remark: '',
    uploadUserAvatar: []
  })

  const pwdForm = reactive({
    password: '',
    newPassword: '',
    confirmPassword: ''
  })

  const displayAvatar = computed(() => userInfo.value.avatar)

  const rules = reactive<FormRules>({
    nickname: [
      { required: true, message: '请输入昵称', trigger: 'blur' },
      { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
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
    uploadUserAvatar: [{ required: true, message: '请上传头像', trigger: 'blur' }]
  })

  const checkConfirmPassword = (
    _rule: unknown,
    value: string,
    callback: (error?: string | Error) => void
  ) => {
    if (pwdForm.newPassword !== value) {
      callback(new Error('两次输入密码不一致'))
    } else {
      callback()
    }
  }

  const checkNewPassword = (
    _rule: unknown,
    value: string,
    callback: (error?: string | Error) => void
  ) => {
    if (pwdForm.password === value) {
      callback(new Error('新密码不能与当前密码相同'))
    } else {
      callback()
    }
  }

  const rulesPwd = reactive<FormRules>({
    password: [
      { required: true, message: '请输入当前密码', trigger: 'blur' },
      {
        pattern: /^(?=.*\d)(?=.*[a-zA-Z])(?=.*[^\da-zA-Z\s])[^\s]{6,12}$/,
        message: '至少包含字母、数字、特殊字符，6,12位（不允许空格）',
        trigger: 'blur'
      }
    ],
    newPassword: [
      { required: true, message: '请输入新密码', trigger: 'blur' },
      {
        pattern: /^(?=.*\d)(?=.*[a-zA-Z])(?=.*[^\da-zA-Z\s])[^\s]{6,12}$/,
        message: '至少包含字母、数字、特殊字符，6,12位（不允许空格）',
        trigger: 'blur'
      },
      { validator: checkNewPassword, trigger: 'blur' }
    ],
    confirmPassword: [
      { required: true, message: '请输入确认新密码', trigger: 'blur' },
      {
        pattern: /^(?=.*\d)(?=.*[a-zA-Z])(?=.*[^\da-zA-Z\s])[^\s]{6,12}$/,
        message: '至少包含字母、数字、特殊字符，6,12位（不允许空格）',
        trigger: 'blur'
      },
      { validator: checkConfirmPassword, trigger: 'blur' }
    ]
  })

  const initFormData = (info: Api.Auth.UserInfo) => {
    form.nickname = info.nickname || ''
    form.email = info.email || ''
    form.phone = info.phone || ''
    form.sex = info.sex || ''
    form.remark = info.remark || ''
    form.avatar = info.avatar || ''
    form.uploadUserAvatar = info.avatar
      ? [{ uid: Date.now(), url: info.avatar, name: info.avatar, status: 'success' }]
      : []
  }

  const loadUserInfo = async () => {
    const data = await fetchGetUserInfo()
    userStore.setUserInfo(data)
    initFormData(data)
  }

  onMounted(() => {
    loadUserInfo()
  })

  const edit = async () => {
    if (!isEdit.value) {
      isEdit.value = true
      return
    }
    if (!ruleFormRef.value) return
    await ruleFormRef.value.validate(async (valid) => {
      if (!valid) return
      if (form.uploadUserAvatar.length > 0) {
        form.avatar = form.uploadUserAvatar[0].url as string
      }
      await fetchPostUserUpdateProfile({
        avatar: form.avatar,
        nickname: form.nickname,
        sex: form.sex,
        phone: form.phone,
        email: form.email,
        remark: form.remark
      })
      await loadUserInfo()
      ElMessage.success('更新成功')
      isEdit.value = false
    })
  }

  const editPwd = async () => {
    if (!isEditPwd.value) {
      isEditPwd.value = true
      return
    }
    if (!ruleFormPwdRef.value) return
    await ruleFormPwdRef.value.validate(async (valid) => {
      if (!valid) return
      await fetchPostUserUpdatePassword({
        id: userInfo.value.id,
        oldPassword: CryptoJS.MD5(pwdForm.password).toString(CryptoJS.enc.Hex),
        newPassword: CryptoJS.MD5(pwdForm.newPassword).toString(CryptoJS.enc.Hex)
      })
      ElMessage.success('密码更新成功')
      isEditPwd.value = false
      pwdForm.confirmPassword = ''
      pwdForm.newPassword = ''
      pwdForm.password = ''
      ruleFormPwdRef.value?.clearValidate()
    })
  }
</script>








































