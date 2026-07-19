import request from '@/utils/http'
// 获取租户列表
export function fetchGetTenantList(params: Api.TenantManage.TenantSearchParams) {
  return request.get<Api.TenantManage.TenantList>({
    url: '/bedrock-system/tenant/page',
    params
  })
}

// 获取租户详情
export function fetchGetTenantDetail(id: string) {
  return request.get<Api.TenantManage.TenantFormData>({
    url: '/bedrock-system/tenant/detail',
    params: { id }
  })
}

// 获取租户详情
export function fetchGetTenantInof() {
  return request.get<Api.TenantManage.TenantFormData>({
    url: '/bedrock-system/tenant/info'
  })
}
/**添加保存方法 */
export function fetchPostTenantSubmit(data: Api.TenantManage.TenantFormData) {
  return request.post<null>({
    url: '/bedrock-system/tenant/submit',
    data
  })
}
/**修改方法 */
export function fetchPostTenantEdit(data: Api.TenantManage.TenantFormData) {
  return request.put<null>({
    url: '/bedrock-system/tenant/edit',
    data
  })
}
/**删除方法 */
export function fetchPostTenantRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/tenant/remove',
    params: { id }
  })
}
/**启用禁用方法 */
export function fetchPostTenantEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-system/tenant/enable-status',
    params
  })
}
