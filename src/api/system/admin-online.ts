import request from '@/utils/http'
// 获取在线用户列表
export function fetchGetUserOnlineList() {
  return request.get<Api.UserOnLineManage.UserOnLineList>({
    url: '/bedrock-system/admin-online/page'
  })
}
