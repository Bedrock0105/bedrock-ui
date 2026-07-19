import request from '@/utils/http'

/**
 * 登录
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
 * 退出登录接口
 * @returns 退出登录接口
 */
export function fetchPostLogOut(userId?: string) {
  return request.post<null>({
    url: '/bedrock-auth/oauth/logout',
    params: { userId },
    isLogin: true,
    showErrorMessage: false // 不显示错误消息
    // 自定义请求头
    // headers: {
    //   'X-Custom-Header': 'your-custom-value'
    // }
  })
}

/**
 * 获取用户信息
 * @returns 用户信息
 */
export function fetchGetUserInfo() {
  return request.get<Api.Auth.UserInfo>({
    url: '/bedrock-system/admin/info'
    // 自定义请求头
    // headers: {
    //   'X-Custom-Header': 'your-custom-value'
    // }
  })
}
