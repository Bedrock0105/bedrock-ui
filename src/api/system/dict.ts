import request from '@/utils/http'
// 根据字典编码获取字典项
export function fetchGetDictValue(params: { dictCode: string; parentId?: string }) {
  return request.get<Api.DictManage.DictListItem[]>({
    url: '/bedrock-system/dict/dict-value',
    params,
    crypto: true
  })
}
// 字典详情
export function fetchGetDictDetail(id: string) {
  return request.get<Api.DictManage.DictFormData>({
    url: '/bedrock-system/dict/detail',
    params: { id },
    crypto: true
  })
}
// 根据字典编码获取字典项(分页列表)
export function fetchGetDictPage(params: Api.DictManage.DictSearchPageParams) {
  return request.get<Api.DictManage.DictList>({
    url: '/bedrock-system/dict/page',
    params,
    crypto: true
  })
}
/**添加保存方法 */
export function fetchPostDictSubmit(data: Api.DictManage.DictFormData) {
  return request.post<null>({
    url: '/bedrock-system/dict/submit',
    data,
    crypto: true
  })
}
/**修改方法 */
export function fetchPostDictEdit(data: Api.DictManage.DictFormData) {
  return request.put<null>({
    url: '/bedrock-system/dict/edit',
    data,
    crypto: true
  })
}
/**启用禁用方法 */
export function fetchPostDictEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-system/dict/enable-status',
    params,
    crypto: true
  })
}
// 根据字典编码获取字典项(无分页列表)
export function fetchGetDictList(params: Api.DictManage.DictSearchParams) {
  return request.get<Api.DictManage.DictListItem[]>({
    url: '/bedrock-system/dict/list',
    params,
    crypto: true
  })
}

/**删除方法 */
export function fetchPostDictRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/dict/remove',
    params: { id },
    crypto: true
  })
}
