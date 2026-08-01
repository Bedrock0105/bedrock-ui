import request from '@/utils/http'
// 获取组织树
export function fetchGetDeptTree() {
  return request.get<Api.DeptManage.DeptListItem[]>({
    url: '/bedrock-system/dept/tree',
    crypto: true
  })
}
// 获取详情
export function fetchGetDeptDtail(id: string) {
  return request.get<Api.DeptManage.DeptDetail[]>({
    url: '/bedrock-system/dept/detail',
    params: { id },
    crypto: true
  })
}
/**添加方法 */
export function fetchPostDeptSubmit(data: Api.DeptManage.DeptFormData) {
  return request.post<null>({
    url: '/bedrock-system/dept/submit',
    data,
    crypto: true
  })
}
/**修改方法 */
export function fetchPostDeptEdit(data: Api.DeptManage.DeptFormData) {
  return request.put<null>({
    url: '/bedrock-system/dept/edit',
    data,
    crypto: true
  })
}
/**删除方法 */
export function fetchPostDeptRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/dept/remove',
    params: { id },
    crypto: true
  })
}
