import request from '@/utils/http'
// 获取用户列表
export function fetchGetUserList(params: Api.UserManage.UserSearchParams) {
  return request.get<Api.UserManage.UserList>({
    url: '/bedrock-system/admin/page',
    params,
    crypto: true
  })
}

// 获取用户详情
export function fetchGetUserDetail(id: string) {
  return request.get<Api.UserManage.UserListDetail>({
    url: '/bedrock-system/admin/detail',
    params: { id },
    crypto: true
  })
}
/**启用禁用方法 */
export function fetchPostUserEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-system/admin/enable-status',
    params,
    crypto: true
  })
}
/**添加保存方法 */
export function fetchPostUserSubmit(data: Api.UserManage.UserListFormData) {
  return request.post<null>({
    url: '/bedrock-system/admin/submit',
    data,
    crypto: true
  })
}
/**修改方法 */
export function fetchPostUserEdit(data: Api.UserManage.UserListFormData) {
  return request.put<null>({
    url: '/bedrock-system/admin/edit',
    data,
    crypto: true
  })
}
/**修改个人信息 */
export function fetchPostUserUpdateProfile(data: Api.UserManage.UserProfileFormData) {
  return request.put<null>({
    url: '/bedrock-system/admin/update-profile',
    data,
    crypto: true
  })
}
/**修改密码方法 */
export function fetchPostUserUpdatePassword(params: {
  id?: string
  oldPassword: string
  newPassword: string
}) {
  return request.put<null>({
    url: '/bedrock-system/admin/update-password',
    params,
    showErrorMessage: true,
    crypto: true
  })
}
/*重置密码方法 */
export function fetchPostUserResetPassword(params: { ids: string; newPassword: string }) {
  return request.put<null>({
    url: '/bedrock-system/admin/reset-password',
    params,
    crypto: true
  })
}
/**删除方法 */
export function fetchPostAdminRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/admin/remove',
    params: { id },
    crypto: true
  })
}
