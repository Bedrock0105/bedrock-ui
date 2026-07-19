import request from '@/utils/http'

/** 获取 API Key 配置分页列表 */
export function fetchGetAiApiKeyList(params: Api.AiApiKeyManage.AiApiKeySearchPageParams) {
  return request.get<Api.AiApiKeyManage.AiApiKeyPage>({
    url: '/bedrock-ai/ai-api-key/list-page',
    params
  })
}

/** 获取 API Key 配置详情 */
export function fetchGetAiApiKeyDetail(id: string) {
  return request.get<Api.AiApiKeyManage.AiApiKeyFormData>({
    url: '/bedrock-ai/ai-api-key/detail',
    params: { id }
  })
}

/** 新增 API Key 配置 */
export function fetchPostAiApiKeySubmit(data: Api.AiApiKeyManage.AiApiKeyFormData) {
  return request.post<null>({
    url: '/bedrock-ai/ai-api-key/submit',
    data
  })
}

/** 修改 API Key 配置 */
export function fetchPostAiApiKeyEdit(data: Api.AiApiKeyManage.AiApiKeyFormData) {
  return request.put<null>({
    url: '/bedrock-ai/ai-api-key/edit',
    data
  })
}

/** 删除 API Key 配置 */
export function fetchPostAiApiKeyRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-api-key/remove',
    params: { id }
  })
}

/** 启用/禁用 API Key 配置 */
export function fetchPostAiApiKeyEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-api-key/enable-status',
    params
  })
}

/** 获取已启用的 API Key 配置列表（供模型关联下拉选择） */
export function fetchGetAiApiKeyOptions() {
  return request.get<Api.AiApiKeyManage.AiApiKeyListItem[]>({
    url: '/bedrock-ai/ai-api-key/list',
    params: { status: 1 }
  })
}
