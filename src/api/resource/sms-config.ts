import request from '@/utils/http'
// 获取配置列表
export function fetchGetSmsConfigList(params: Api.SmsConfigManage.SmsConfigSearchPageParams) {
  return request.get<Api.SmsConfigManage.SmsConfigPage>({
    url: '/bedrock-resource/sms-config/list-page',
    params,
    crypto: true
  })
}

// 获取配置详情
export function fetchGetSmsConfigDetail(id: string) {
  return request.get<Api.SmsConfigManage.SmsConfigFormData>({
    url: '/bedrock-resource/sms-config/detail',
    params: { id },
    crypto: true
  })
}
/**添加保存方法 */
export function fetchPostSmsConfigSubmit(data: Api.SmsConfigManage.SmsConfigFormData) {
  return request.post<null>({
    url: '/bedrock-resource/sms-config/submit',
    data,
    crypto: true
  })
}
/**修改方法 */
export function fetchPostSmsConfigEdit(data: Api.SmsConfigManage.SmsConfigFormData) {
  return request.put<null>({
    url: '/bedrock-resource/sms-config/edit',
    data,
    crypto: true
  })
}
/**删除方法 */
export function fetchPostSmsConfigRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-resource/sms-config/remove',
    params: { id },
    crypto: true
  })
}

/**启用禁用方法 */
export function fetchPostSmsConfigEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-resource/sms-config/enable-status',
    params,
    crypto: true
  })
}
