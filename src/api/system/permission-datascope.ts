import request from '@/utils/http'
// 查询数据权限列表(无分页列表)
export function fetchGetDataPermissionList(params: Api.DataPermission.DataPermissionSearchParams) {
  return request.get<Api.DataPermission.DataPermissionListItem[]>({
    url: '/bedrock-system/permission-datascope/list',
    params
  })
}
// 查询数据权限树列表列表
export function fetchGetTreePermissionData() {
  return request.get<Api.Common.TreeNode[]>({
    url: '/bedrock-system/permission-datascope/tree-permission-data'
  })
}
// 查询数据权限列表(分页列表)
export function fetchGetDataPermissionPage(
  params: Api.DataPermission.DataPermissionPageSearchParams
) {
  return request.get<Api.DataPermission.DataPermissionPage>({
    url: '/bedrock-system/permission-datascope/page',
    params
  })
}

/**删除方法 */
export function fetchPostDataPermissionRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/permission-datascope/remove',
    params: { id }
  })
}
// 字典详情
export function fetchGetDataPermissiontDetail(id: string) {
  return request.get<Api.DataPermission.DataPermissionFormData>({
    url: '/bedrock-system/permission-datascope/detail',
    params: { id }
  })
}

/**添加保存方法 */
export function fetchPostDataPermissionSubmit(data: Api.DataPermission.DataPermissionFormData) {
  return request.post<null>({
    url: '/bedrock-system/permission-datascope/submit',
    data
  })
}
/**修改方法 */
export function fetchPostDataPermissionEdit(data: Api.DataPermission.DataPermissionFormData) {
  return request.put<null>({
    url: '/bedrock-system/permission-datascope/edit',
    data
  })
}
