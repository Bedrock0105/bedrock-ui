/**
 * 社交登录跨站上下文（sessionStorage）。
 * <p>
 * 点第三方按钮会整页离开本站去 IdP，再跳回回调页；Vue 内存里的租户 / 来源页 / redirect 都会丢。
 * 因此在跳走前写入，回调换 token 后再读出决定跳转，用完清理。
 * </p>
 */
export const SOCIAL_STORAGE = {
  /** app=主登录；oauth=授权登录页，决定换 token 后回首页还是跳 authorize */
  intent: 'social_intent',
  /** 登录页填写的租户，回调调 /oauth/token 时带 X-Tenant-Id */
  tenantId: 'social_tenant_id',
  /** 主登录 ?redirect=，登录成功后回业务页 */
  redirect: 'social_redirect'
} as const

export type SocialLoginIntent = 'app' | 'oauth'

export function saveSocialLoginContext(payload: {
  intent: SocialLoginIntent
  tenantId: string
  redirect?: string
}) {
  sessionStorage.setItem(SOCIAL_STORAGE.intent, payload.intent)
  sessionStorage.setItem(SOCIAL_STORAGE.tenantId, payload.tenantId || '000000')
  if (payload.redirect) {
    sessionStorage.setItem(SOCIAL_STORAGE.redirect, payload.redirect)
  } else {
    sessionStorage.removeItem(SOCIAL_STORAGE.redirect)
  }
}

export function readSocialLoginContext() {
  return {
    intent: (sessionStorage.getItem(SOCIAL_STORAGE.intent) as SocialLoginIntent | null) || 'app',
    tenantId: sessionStorage.getItem(SOCIAL_STORAGE.tenantId) || '000000',
    redirect: sessionStorage.getItem(SOCIAL_STORAGE.redirect) || ''
  }
}

export function clearSocialLoginContext() {
  sessionStorage.removeItem(SOCIAL_STORAGE.intent)
  sessionStorage.removeItem(SOCIAL_STORAGE.tenantId)
  sessionStorage.removeItem(SOCIAL_STORAGE.redirect)
}
