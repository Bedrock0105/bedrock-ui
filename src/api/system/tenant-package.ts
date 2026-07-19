import request from '@/utils/http'
// 获取产品列表
export function fetchGetTenantPackagePage(
  params: Api.TenantPackageManage.TenantPackageSearchParams
) {
  return request.get<Api.TenantPackageManage.TenantPackageList>({
    url: '/bedrock-system/tenant-package/page',
    params
  })
}
// 获取产品列表
export function fetchGetTenantPackageList(
  params: Api.TenantPackageManage.TenantPackageSearchParams
) {
  return request.get<Api.TenantPackageManage.TeanntPackageListItem[]>({
    url: '/bedrock-system/tenant-package/list',
    params
  })
}
// 获取客产品详情
export function fetchGetTenantPackageDetail(id: string) {
  return request.get<Api.TenantPackageManage.TenantPackageFormData>({
    url: '/bedrock-system/tenant-package/detail',
    params: { id }
  })
}
/**添加保存方法 */
export function fetchPostTenantPackageSubmit(data: Api.TenantPackageManage.TenantPackageFormData) {
  return request.post<null>({
    url: '/bedrock-system/tenant-package/submit',
    data
  })
}
/**修改方法 */
export function fetchPostTenantPackageEdit(data: Api.TenantPackageManage.TenantPackageFormData) {
  return request.put<null>({
    url: '/bedrock-system/tenant-package/edit',
    data
  })
}
/**删除方法 */
export function fetchPostTenantPackageRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/tenant-package/remove',
    params: { id }
  })
}
