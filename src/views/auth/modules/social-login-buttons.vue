<!--
  社交登录按钮区：拉 /oauth/social/providers 渲染；
  icon 走 ArtSvgIcon（Iconify 名如 ri:github-fill），点击整页跳 render，不用 XHR。
-->
<template>
  <div v-if="providers.length" class="social-login">
    <div class="social-sep">或使用第三方登录</div>
    <div class="social-list">
      <button
        v-for="item in providers"
        :key="item.source"
        type="button"
        class="social-btn"
        :title="item.source"
        :aria-label="`使用 ${item.source} 登录`"
        @click="handleClick(item)"
      >
        <!-- icons 配置为 Iconify；非 iconify 名时用默认图标 -->
        <ArtSvgIcon :icon="resolveIcon(item.icon)" class="text-xl" />
        <span class="social-label">{{ item.source }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { fetchSocialProviders, getSocialRenderUrl } from '@/api/auth'
  import {
    saveSocialLoginContext,
    type SocialLoginIntent
  } from '@/views/auth/modules/social-login-context'

  defineOptions({ name: 'SocialLoginButtons' })

  const props = withDefaults(
    defineProps<{
      /** app=主登录成功回业务页；oauth=授权登录成功后跳 authorize */
      intent: SocialLoginIntent
      /** 当前登录表单租户，跨站回来调 token 要用 */
      tenantId: string
      /** 主登录 ?redirect=，可选 */
      redirect?: string
    }>(),
    {
      redirect: ''
    }
  )

  const DEFAULT_ICON = 'ri:share-forward-line'
  const providers = ref<Api.Auth.SocialProvider[]>([])

  /** Iconify 一般为 prefix:name；否则回落默认图标 */
  const resolveIcon = (icon?: string) => {
    if (icon && icon.includes(':') && !/^https?:\/\//i.test(icon)) {
      return icon
    }
    return DEFAULT_ICON
  }

  onMounted(async () => {
    try {
      const list = await fetchSocialProviders()
      providers.value = Array.isArray(list) ? list.filter((p) => p?.source) : []
    } catch {
      // 拉平台失败静默隐藏，不影响账号密码登录
      providers.value = []
    }
  })

  const handleClick = (item: Api.Auth.SocialProvider) => {
    // 跳 IdP 前写入上下文，回调页才能恢复租户 / 跳转意图（见 social-login-context.ts）
    saveSocialLoginContext({
      intent: props.intent,
      tenantId: props.tenantId,
      redirect: props.redirect
    })
    window.location.href = getSocialRenderUrl(item.source)
  }
</script>

<style scoped lang="scss">
  .social-login {
    margin-top: 1.5rem;
  }

  .social-sep {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.95rem;
    color: var(--art-gray-500, #6b7280);
    font-size: 0.78rem;

    &::before,
    &::after {
      content: '';
      flex: 1;
      height: 1px;
      background: var(--art-gray-200, #e5e7eb);
    }
  }

  .social-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.65rem;
  }

  .social-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.4rem;
    min-height: 2.5rem;
    padding: 0 0.85rem;
    border-radius: 10px;
    border: 1px solid var(--art-gray-200, #e5e7eb);
    background: var(--default-box-color, #fff);
    color: var(--art-gray-800, #1f2937);
    cursor: pointer;
    font-size: 0.8rem;
    font-weight: 600;
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;

    &:hover {
      border-color: var(--el-color-primary);
    }
  }

  .social-label {
    max-width: 6rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
