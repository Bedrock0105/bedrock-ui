<!--
  社交登录前端回调页。
  IdP 按 YAML redirect-uri 跳回此处并带 code/state；
  用 grant_type=social 换本系统 token（不写后端 Session）。
  intent=app → 回 redirect 或首页；intent=oauth → 与密码授权登录一样整页跳 authorize。
-->
<template>
  <div class="callback-wrap">
    <div class="callback-card">
      <template v-if="errorMsg">
        <p class="title error">社交登录失败</p>
        <p class="msg">{{ errorMsg }}</p>
        <ElButton type="primary" @click="goLogin">返回登录</ElButton>
      </template>
      <template v-else>
        <p class="title">正在完成社交登录…</p>
        <p class="msg">请稍候，正在换取访问令牌</p>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { fetchLogin, getOAuthAuthorizeRedirectUrl } from '@/api/auth'
  import { useUserStore } from '@/store/modules/user'
  import {
    clearSocialLoginContext,
    readSocialLoginContext
  } from '@/views/auth/modules/social-login-context'
  import { ElMessage } from 'element-plus'

  defineOptions({ name: 'SocialCallback' })

  const route = useRoute()
  const router = useRouter()
  const userStore = useUserStore()

  const errorMsg = ref('')

  const goLogin = () => {
    const { intent } = readSocialLoginContext()
    clearSocialLoginContext()
    router.replace(intent === 'oauth' ? { name: 'OAuthLogin' } : { name: 'Login' })
  }

  onMounted(async () => {
    // hash 路由下 IdP 常把 code/state 放在 # 前的 search；同时合并 route.query
    const oauthParams: Record<string, string> = {}
    for (const [k, v] of Object.entries(route.query)) {
      if (v != null && v !== '') {
        oauthParams[k] = Array.isArray(v) ? String(v[0]) : String(v)
      }
    }
    new URLSearchParams(window.location.search).forEach((v, k) => {
      if (v) {
        oauthParams[k] = v
      }
    })
    const source = String(route.params.source || oauthParams.source || '')
    if (source) {
      oauthParams.source = source
    }

    // 跨站回来后从 sessionStorage 恢复租户与跳转意图（点击社交按钮时写入）
    const { intent, tenantId, redirect } = readSocialLoginContext()
    try {
      const { access_token, token_type, refresh_token } = await fetchLogin(
        {
          grantType: 'social',
          scope: 'all',
          params: oauthParams
        },
        tenantId
      )
      if (!access_token) {
        throw new Error('未返回 access_token')
      }
      userStore.setToken(access_token, token_type, refresh_token)
      userStore.setLoginStatus(true)
      userStore.setTenantID(tenantId)
      clearSocialLoginContext()
      if (intent === 'oauth') {
        console.log('社交登录成功oauth，跳转', redirect || '/')
        // 与 /auth/oauth/login 密码登录成功路径一致
        window.location.href = getOAuthAuthorizeRedirectUrl()
        return
      }
      // hash 路由下 code/state 在 # 前的 search，router.replace 清不掉
      console.log('社交登录成功，跳转', redirect || '/')
      const target = redirect || '/'
      const hashPath = target.startsWith('/') ? target : `/${target}`
      window.history.replaceState(null, '', `${window.location.pathname}#${hashPath}`)
      await router.replace(hashPath)
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : '社交登录失败'
      errorMsg.value = msg
      ElMessage.error(msg)
    }
  })
</script>

<style scoped lang="scss">
  .callback-wrap {
    display: grid;
    place-items: center;
    min-height: 100vh;
    padding: 1.5rem;
    background: var(--default-bg-color, #f5f7fa);
  }

  .callback-card {
    width: min(22rem, 100%);
    padding: 2rem 1.5rem;
    border-radius: 16px;
    background: var(--default-box-color, #fff);
    box-shadow: 0 12px 40px rgba(15, 23, 42, 0.08);
    text-align: center;
  }

  .title {
    margin: 0 0 0.5rem;
    font-size: 1.15rem;
    font-weight: 600;

    &.error {
      color: var(--el-color-danger);
    }
  }

  .msg {
    margin: 0 0 1.25rem;
    font-size: 0.875rem;
    color: var(--art-gray-500, #6b7280);
  }
</style>
