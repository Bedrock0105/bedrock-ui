import request from '@/utils/http'
// 获取客户端列表
export function fetchGetClientList(params: Api.ClientManage.ClientSearchParams) {
  return request.get<Api.ClientManage.ClientList>({
    url: '/bedrock-system/client/page',
    params
  })
}

// 获取客户端详情
export function fetchGetClientDetail(id: string) {
  return request.get<Api.ClientManage.ClientFormData>({
    url: '/bedrock-system/client/detail',
    params: { id }
  })
}
/**添加保存方法 */
export function fetchPostClientSubmit(data: Api.ClientManage.ClientFormData) {
  return request.post<null>({
    url: '/bedrock-system/client/submit',
    data
  })
}
/**修改方法 */
export function fetchPostClientEdit(data: Api.ClientManage.ClientFormData) {
  return request.put<null>({
    url: '/bedrock-system/client/edit',
    data
  })
}
/**删除方法 */
export function fetchPostClientRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/client/remove',
    params: { id }
  })
}
