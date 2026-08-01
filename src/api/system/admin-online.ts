import request from '@/utils/http'
// 获取在线用户列表
export function fetchGetUserOnlineList(params: Api.Common.CommonSearchParams) {
  return request.get<Api.UserOnLineManage.UserOnLineList>({
    url: '/bedrock-system/admin-online/page',
    params,
    crypto: true
  })
}
