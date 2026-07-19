import request from '@/utils/http'
// 获取配置列表
export function fetchGetEmailConfigList(params: Api.EmailConfigManage.EmailConfigSearchPageParams) {
  return request.get<Api.EmailConfigManage.EmailConfigPage>({
    url: '/bedrock-resource/email-config/list-page',
    params
  })
}

// 获取配置详情
export function fetchGetEmailConfigDetail(id: string) {
  return request.get<Api.EmailConfigManage.EmailConfigFormData>({
    url: '/bedrock-resource/email-config/detail',
    params: { id }
  })
}
/**添加保存方法 */
export function fetchPostEmailConfigSubmit(data: Api.EmailConfigManage.EmailConfigFormData) {
  return request.post<null>({
    url: '/bedrock-resource/email-config/submit',
    data
  })
}
/**修改方法 */
export function fetchPostEmailConfigEdit(data: Api.EmailConfigManage.EmailConfigFormData) {
  return request.put<null>({
    url: '/bedrock-resource/email-config/edit',
    data
  })
}
/**删除方法 */
export function fetchPostEmailConfigRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-resource/email-config/remove',
    params: { id }
  })
}

/**启用禁用方法 */
export function fetchPostEmailConfigEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-resource/email-config/enable-status',
    params
  })
}
