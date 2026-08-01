import request from '@/utils/http'
// 查询数据权限列表(分页列表)
export function fetchGetApiPermissionPage(params: Api.ApiPermission.ApiPermissionPageSearchParams) {
  return request.get<Api.ApiPermission.ApiPermissionPage>({
    url: '/bedrock-system/permission-api/page',
    params,
    crypto: true
  })
}

// 查询数据权限树列表列表
export function fetchGetTreePermissionApi() {
  return request.get<Api.Common.TreeNode[]>({
    url: '/bedrock-system/permission-api/tree-permission-api',
    crypto: true
  })
}

/**删除方法 */
export function fetchPostApiPermissionRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/permission-api/remove',
    params: { id },
    crypto: true
  })
}
// 详情
export function fetchGetApiPermissiontDetail(id: string) {
  return request.get<Api.ApiPermission.ApiPermissionFormData>({
    url: '/bedrock-system/permission-api/detail',
    params: { id },
    crypto: true
  })
}

/**添加保存方法 */
export function fetchPostApiPermissionSubmit(data: Api.ApiPermission.ApiPermissionFormData) {
  return request.post<null>({
    url: '/bedrock-system/permission-api/submit',
    data,
    crypto: true
  })
}
/**修改方法 */
export function fetchPostApiPermissionEdit(data: Api.ApiPermission.ApiPermissionFormData) {
  return request.put<null>({
    url: '/bedrock-system/permission-api/edit',
    data,
    crypto: true
  })
}
