import request from '@/utils/http'
// 获取配置列表
export function fetchGetParamConfigList(params: Api.ParamConfigManage.ParamConfigSearchParams) {
  return request.get<Api.ParamConfigManage.ParamConfigPage>({
    url: '/bedrock-system/param-config/page',
    params,
    crypto: true
  })
}

// 获取配置详情
export function fetchGetParamConfigDetail(id: string) {
  return request.get<Api.ParamConfigManage.ParamConfigFormData>({
    url: '/bedrock-system/param-config/detail',
    params: { id },
    crypto: true
  })
}
/**添加保存方法 */
export function fetchPostParamConfigSubmit(data: Api.ParamConfigManage.ParamConfigFormData) {
  return request.post<null>({
    url: '/bedrock-system/param-config/submit',
    data,
    crypto: true
  })
}
/**修改方法 */
export function fetchPostParamConfigEdit(data: Api.ParamConfigManage.ParamConfigFormData) {
  return request.put<null>({
    url: '/bedrock-system/param-config/edit',
    data,
    crypto: true
  })
}
/**删除方法 */
export function fetchPostParamConfigRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/param-config/remove',
    params: { id },
    crypto: true
  })
}
