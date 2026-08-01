import request from '@/utils/http'
// 获取配置列表
export function fetchGetOssConfigList(params: Api.OssConfigManage.OssConfigSearchPageParams) {
  return request.get<Api.OssConfigManage.OssConfigPage>({
    url: '/bedrock-resource/oss-config/list-page',
    params,
    crypto: true
  })
}

// 获取配置详情
export function fetchGetOssConfigDetail(id: string) {
  return request.get<Api.OssConfigManage.OssConfigFormData>({
    url: '/bedrock-resource/oss-config/detail',
    params: { id },
    crypto: true
  })
}
/**添加保存方法 */
export function fetchPostOssConfigSubmit(data: Api.OssConfigManage.OssConfigFormData) {
  return request.post<null>({
    url: '/bedrock-resource/oss-config/submit',
    data,
    crypto: true
  })
}
/**修改方法 */
export function fetchPostOssConfigEdit(data: Api.OssConfigManage.OssConfigFormData) {
  return request.put<null>({
    url: '/bedrock-resource/oss-config/edit',
    data,
    crypto: true
  })
}
/**删除方法 */
export function fetchPostOssConfigRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-resource/oss-config/remove',
    params: { id },
    crypto: true
  })
}

/**启用禁用方法 */
export function fetchPostOssConfigEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-resource/oss-config/enable-status',
    params,
    crypto: true
  })
}
