import request from '@/utils/http'
//分页查询
export function fetchGetRolePage(params: Api.RoleManage.RolePageSearchParams) {
  return request.get<Api.RoleManage.RolePageList>({
    url: '/bedrock-system/role/page',
    params,
    crypto: true
  })
}
/** 无分页查询 */
export function fetchGetRoleList(params: Api.RoleManage.RoleSearchParams) {
  return request.get<Api.RoleManage.RoleListItem[]>({
    url: '/bedrock-system/role/list',
    params,
    crypto: true
  })
}
/** 保存角色 */
export function fetchPostRoleSave(data: Api.RoleManage.RoleListItem) {
  return request.post<Api.RoleManage.RoleListItem[]>({
    url: '/bedrock-system/role/submit',
    data,
    crypto: true
  })
}
/** 修改角色 */
export function fetchPostRoleEdit(data: Api.RoleManage.RoleListItem) {
  return request.put<Api.RoleManage.RoleListItem[]>({
    url: '/bedrock-system/role/edit',
    data,
    crypto: true
  })
}
/**删除方法 */
export function fetchPostRoleRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/role/remove',
    params: { id },
    crypto: true
  })
}
/** 保存权限 */
export function fetchPostSavePermission(data: Api.RoleManage.RoleSubmitPermissionParam) {
  return request.post<null>({
    url: '/bedrock-system/role/save-permission',
    data,
    crypto: true
  })
}
/** 查询权限 */
export function fetchGetPermission(
  params: Omit<Api.RoleManage.RoleSubmitPermissionParam, 'permissionIds'>
) {
  return request.get<string[]>({
    url: '/bedrock-system/role/permission',
    params,
    crypto: true
  })
}
/** 保存菜单权限 */
export function fetchPostSavePermissionMenu(data: Api.RoleManage.RoleSubmitPermissionParam) {
  return request.post<null>({
    url: '/bedrock-system/role/save-permission-menu',
    data,
    crypto: true
  })
}
/** 查询菜单权限 */
export function fetchGetPermissionMenu(roleId: string) {
  return request.get<string[]>({
    url: '/bedrock-system/role/permission-menu',
    params: { roleId },
    crypto: true
  })
}
