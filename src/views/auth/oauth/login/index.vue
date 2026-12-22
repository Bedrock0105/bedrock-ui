<!-- OAuth 授权登录页（与主登录页 index.vue 风格保持一致） -->
<template>
  <div class="flex w-full h-screen">
    <LoginLeftView />

    <div class="relative flex-1">
      <AuthTopBar />

      <div class="auth-right-wrap">
        <div class="form">
          <h3 class="title">{{ $t('login.title') }}</h3>
          <p class="sub-title">{{ $t('login.subTitle') }}</p>
          <p v-if="oauthClientId" class="sub-title text-g-700 mb-4">
            正在授权给客户端 <strong>{{ oauthClientId }}</strong>
          </p>

          <ElForm
            ref="formRef"
            :model="formData"
            :rules="rules"
            :key="formKey"
            @keyup.enter="handleSubmit"
            style="margin-top: 25px"
          >
            <ElFormItem prop="account">
              <ElSelect v-model="formData.account" @change="setupAccount">
                <ElOption
                  v-for="account in accounts"
                  :key="account.key"
                  :label="account.label"
                  :value="account.key"
                >
                  <span>{{ account.label }}</span>
                </ElOption>
              </ElSelect>
            </ElFormItem>

            <ElFormItem v-if="!hasTenantId" prop="tenantId">
              <ElInput
                class="custom-height"
                :placeholder="$t('login.placeholder.tenantId')"
                v-model.trim="formData.tenantId"
              />
            </ElFormItem>

            <ElFormItem prop="username">
              <ElInput
                class="custom-height"
                :placeholder="$t('login.placeholder.username')"
                v-model.trim="formData.username"
              />
            </ElFormItem>

            <ElFormItem prop="password">
              <ElInput
                class="custom-height"
                :placeholder="$t('login.placeholder.password')"
                v-model.trim="formData.password"
                type="password"
                autocomplete="off"
                show-password
              />
            </ElFormItem>

            <!-- 推拽验证 -->
            <div class="relative pb-5 mt-6">
              <div
                class="relative z-[2] overflow-hidden select-none rounded-lg border border-transparent tad-300"
                :class="{ '!border-[#FF4E4F]': !isPassing && isClickPass }"
              >
                <ArtDragVerify
                  ref="dragVerify"
                  v-model:value="isPassing"
                  :text="$t('login.sliderText')"
                  textColor="var(--art-gray-700)"
                  :successText="$t('login.sliderSuccessText')"
                  :progressBarBg="getCssVar('--el-color-primary')"
                  :background="isDark ? '#26272F' : '#F1F1F4'"
                  handlerBg="var(--default-box-color)"
                />
              </div>
              <p
                class="absolute top-0 z-[1] px-px mt-2 text-xs text-[#f56c6c] tad-300"
                :class="{ 'translate-y-10': !isPassing && isClickPass }"
              >
                {{ $t('login.placeholder.slider') }}
              </p>
            </div>

            <div class="flex-cb mt-2 text-sm">
              <ElCheckbox v-model="formData.rememberPassword">{{
                $t('login.rememberPwd')
              }}</ElCheckbox>
              <RouterLink class="text-theme" :to="{ name: 'ForgetPassword' }">{{
                $t('login.forgetPwd')
              }}</RouterLink>
            </div>

            <div style="margin-top: 30px">
              <ElButton
                class="w-full custom-height"
                type="primary"
                @click="handleSubmit"
                :loading="loading"
                v-ripple
              >
                {{ $t('login.btnText') }}
              </ElButton>
            </div>

            <!-- 第三方登录；成功后与密码登录一致，由回调页跳转 authorize -->
            <SocialLoginButtons intent="oauth" :tenant-id="formData.tenantId" />

            <!-- <div class="mt-5 text-sm text-gray-600">
              <span>{{ $t('login.noAccount') }}</span>
              <RouterLink class="text-theme" :to="{ name: 'Register' }">{{
                $t('login.register')
              }}</RouterLink>
            </div> -->
          </ElForm>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import AppConfig from '@/config'
  import { useUserStore } from '@/store/modules/user'
  import { getCssVar } from '@/utils/ui'
  import { useI18n } from 'vue-i18n'
  import { HttpError } from '@/utils/http/error'
  import { fetchLogin, getOAuthAuthorizeRedirectUrl } from '@/api/auth'
  import SocialLoginButtons from '@/views/auth/modules/social-login-buttons.vue'
  import CryptoJS from 'crypto-js'
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { useSettingStore } from '@/store/modules/setting'

  defineOptions({ name: 'OAuthLogin' })

  const settingStore = useSettingStore()
  const { isDark } = storeToRefs(settingStore)

  const { t, locale } = useI18n()
  const route = useRoute()
  const formKey = ref(0)

  // 监听语言切换，重置表单
  watch(locale, () => {
    formKey.value++
  })

  const userStore = useUserStore()
  const isPassing = ref(false)
  const isClickPass = ref(false)

  const systemName = AppConfig.systemInfo.name
  const formRef = ref<FormInstance>()

  type AccountKey = 'super' | 'admin' | 'user'

  export interface Account {
    key: AccountKey
    label: string
    tenantId: string
    userName: string
    password: string
    roles: string[]
  }

  const accounts = computed<Account[]>(() => [
    {
      key: 'super',
      label: t('login.roles.super'),
      tenantId: '000000',
      userName: 'superadmin',
      password: 'superadmin',
      roles: ['R_SUPER']
    },
    {
      key: 'admin',
      label: t('login.roles.admin'),
      tenantId: '000000',
      userName: 'Admin',
      password: '123456',
      roles: ['R_ADMIN']
    },
    {
      key: 'user',
      label: t('login.roles.user'),
      tenantId: '000000',
      userName: 'User',
      password: '123456',
      roles: ['R_USER']
    }
  ])

  const dragVerify = ref()

  const oauthClientId = computed(() => {
    return (
      (route.query.client_id as string) ||
      (route.query.clientId as string) ||
      (new URLSearchParams(window.location.search).get('client_id') as string) ||
      ''
    )
  })

  const oauthTenantId = computed(() => {
    return (
      (route.query.tenant_id as string) ||
      (route.query.tenantId as string) ||
      (new URLSearchParams(window.location.search).get('tenant_id') as string) ||
      ''
    )
  })

  // 授权请求已带租户时隐藏租户输入框，直接使用该租户
  const hasTenantId = computed(() => !!oauthTenantId.value)

  const formData = reactive({
    tenantId: oauthTenantId.value,
    account: '',
    username: '',
    password: '',
    grantType: 'password',
    scope: 'all',
    rememberPassword: true
  })

  const rules = computed<FormRules>(() => ({
    username: [{ required: true, message: t('login.placeholder.username'), trigger: 'blur' }],
    password: [{ required: true, message: t('login.placeholder.password'), trigger: 'blur' }]
  }))

  const loading = ref(false)

  onMounted(() => {
    // 已登录则携 token 整页回 authorize，无需再填表单
    if (userStore.isLogin && userStore.accessToken) {
      window.location.href = getOAuthAuthorizeRedirectUrl()
      return
    }
    setupAccount('super')
  })

  // 设置账号
  const setupAccount = (key: AccountKey) => {
    const selectedAccount = accounts.value.find((account: Account) => account.key === key)
    formData.account = key
    // 授权请求已带租户时以该租户为准，不要被预设账号覆盖
    formData.tenantId = oauthTenantId.value || selectedAccount?.tenantId || '000000'
    formData.username = selectedAccount?.userName ?? ''
    formData.password = selectedAccount?.password ?? ''
  }

  // 登录
  const handleSubmit = async () => {
    if (!formRef.value) return

    try {
      // 表单验证
      const valid = await formRef.value.validate()
      if (!valid) return

      // 拖拽验证
      if (!isPassing.value) {
        isClickPass.value = true
        return
      }

      loading.value = true

      // 登录请求：与主登录页完全一致的接口与参数
      const { username, password } = formData
      const { access_token, token_type, refresh_token } = await fetchLogin(
        {
          username: username,
          password: CryptoJS.MD5(password).toString(CryptoJS.enc.Hex),
          grantType: formData.grantType,
          scope: formData.scope
        },
        formData.tenantId
      )

      // 验证 token
      if (!access_token) {
        throw new Error('Login failed - no token received')
      }

      // 存储 token 和登录状态（与主登录页一致）
      userStore.setToken(access_token, token_type, refresh_token)
      userStore.setLoginStatus(true)
      userStore.setTenantID(formData.tenantId)

      // 登录成功提示
      showLoginSuccessNotice()

      // 整页跳转 authorize，通过 query 参数 Authorization 携带 token
      window.location.href = getOAuthAuthorizeRedirectUrl()
    } catch (error) {
      if (error instanceof HttpError) {
        // console.log(error.code)
      } else {
        console.error('[OAuthLogin] Unexpected error:', error)
        ElMessage.error('登录失败，请稍后重试')
      }
    } finally {
      loading.value = false
      resetDragVerify()
    }
  }

  // 重置拖拽验证
  const resetDragVerify = () => {
    dragVerify.value.reset()
  }

  // 登录成功提示
  const showLoginSuccessNotice = () => {
    setTimeout(() => {
      ElNotification({
        title: t('login.success.title'),
        type: 'success',
        duration: 2500,
        zIndex: 10000,
        message: `${t('login.success.message')}, ${systemName}!`
      })
    }, 1000)
  }
</script>

<style scoped>
  @import '../../login/style.css';
</style>
<style lang="scss" scoped>
  :deep(.el-select__wrapper) {
    height: 40px !important;
  }
</style>
