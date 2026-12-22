import request from '@/utils/http'
import { useUserStore } from '@/store/modules/user'

/**
 * 登录（password 等模式走 /oauth/token）
 * @param params 登录参数
 * @returns 登录响应
 */
export function fetchLogin(params: Api.Auth.LoginParams, tenantId: string) {
  return request.post<Api.Auth.LoginResponse>({
    url: '/bedrock-auth/oauth/token',
    params,
    isLogin: true,
    headers: {
      'X-Tenant-Id': tenantId
    }
    // showSuccessMessage: true // 显示成功消息
    // showErrorMessage: false // 不显示错误消息
  })
}

/**
 * 已启用的社交登录平台列表（后端 SocialAuthEndpoint GET /oauth/social/providers）
 */
export function fetchSocialProviders() {
  return request.get<Api.Auth.SocialProvider[]>({
    url: '/bedrock-auth/oauth/social/providers',
    showErrorMessage: false
  })
}

/**
 * 拼社交授权跳转地址：浏览器整页打开后由后端 302 到第三方授权页
 * @param source 平台标识（如 gitee）
 */
export function getSocialRenderUrl(source: string) {
  return `${import.meta.env.VITE_API_URL}/bedrock-auth/oauth/social/render/${encodeURIComponent(source)}`
}

/**
 * 退出登录接口
 * @returns 退出登录接口
 */
export function fetchPostLogOut(userId?: string) {
  return request.post<null>({
    url: '/bedrock-auth/oauth/logout',
    params: { userId },
    showErrorMessage: false // 不显示错误消息
    // 自定义请求头
    // headers: {
    //   'X-Custom-Header': 'your-custom-value'
    // }
  })
}

/**
 * 获取当前授权请求参数
 * @returns 当前授权请求参数；尚未发起授权时 data 为 null
 */
export function fetchOAuthAuthorizeParam() {
  return request.get<Api.Auth.OAuth2AuthorizeParam>({
    url: '/bedrock-auth/oauth/authorize/param'
  })
}
/**
 * 拼接 OAuth 授权入口 URL，通过 query 参数 Authorization 携带 token（后端 AuthUtil 可读请求参数）
 * @returns 授权重定向 URL，形如 /bedrock-auth/oauth/authorize?Authorization=Bearer%20...
 */
export function getOAuthAuthorizeRedirectUrl() {
  const userStore = useUserStore()
  const authorization = encodeURIComponent(`${userStore.tokenType} ${userStore.accessToken}`)
  return `${import.meta.env.VITE_API_URL}/bedrock-auth/oauth/authorize?Authorization=${authorization}`
}
/**
 * 获取用户信息
 * @returns 用户信息
 */
export function fetchGetUserInfo() {
  return request.get<Api.Auth.UserInfo>({
    url: '/bedrock-system/admin/info',
    crypto: true
  })
}
