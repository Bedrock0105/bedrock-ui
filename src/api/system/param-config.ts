import request from '@/utils/http'
// 获取配置列表
export function fetchGetParamConfigList(params: Api.ParamConfigManage.ParamConfigSearchParams) {
  return request.get<Api.ParamConfigManage.ParamConfigPage>({
    url: '/bedrock-system/param-config/page',
    params
  })
}

// 获取配置详情
export function fetchGetParamConfigDetail(id: string) {
  return request.get<Api.ParamConfigManage.ParamConfigFormData>({
    url: '/bedrock-system/param-config/detail',
    params: { id }
  })
}
/**添加保存方法 */
export function fetchPostParamConfigSubmit(data: Api.ParamConfigManage.ParamConfigFormData) {
  return request.post<null>({
    url: '/bedrock-system/param-config/submit',
    data
  })
}
/**修改方法 */
export function fetchPostParamConfigEdit(data: Api.ParamConfigManage.ParamConfigFormData) {
  return request.put<null>({
    url: '/bedrock-system/param-config/edit',
    data
  })
}
/**删除方法 */
export function fetchPostParamConfigRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-system/param-config/remove',
    params: { id }
  })
}
