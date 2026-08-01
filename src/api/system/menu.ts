import request from '@/utils/http'

// 获取当前登录人菜单权限
export function fetchGetMenuRouters() {
  return request.get<Api.MeunManage.MeunListItem[]>({
    url: '/bedrock-system/menu/routers',
    crypto: true
  })
}
/**添加方法 */
export function fetchPostMenuSubmit(data: Api.MeunManage.MenuFormData) {
  return request.post<null>({
    url: '/bedrock-system/menu/submit',
    data,
    crypto: true
  })
}
/**修改方法 */
export function fetchPostMenuEdit(data: Api.MeunManage.MenuFormData) {
  return request.put<null>({
    url: '/bedrock-system/menu/edit',
    data,
    crypto: true
  })
}
/**启用禁用方法 */
export function fetchPostMenuEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-system/menu/enable-status',
    params,
    crypto: true
  })
}
/**删除方法 */
export function fetchPostMenuRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/menu/remove',
    params: { id },
    crypto: true
  })
}
