import request from '@/utils/http'

/** 获取 AI 模型无分页列表 */
export function fetchGetAiModelSelectList(
  params?: Partial<
    Pick<Api.AiModelManage.AiModelListItem, 'status' | 'modelType' | 'modelName' | 'model'>
  >
) {
  return request.get<Api.AiModelManage.AiModelListItem[]>({
    url: '/bedrock-ai/ai-model/list',
    params
  })
}

/** 获取 AI 模型分页列表 */
export function fetchGetAiModelList(params: Api.AiModelManage.AiModelSearchPageParams) {
  return request.get<Api.AiModelManage.AiModelPage>({
    url: '/bedrock-ai/ai-model/list-page',
    params
  })
}

/** 获取 AI 模型详情 */
export function fetchGetAiModelDetail(id: string) {
  return request.get<Api.AiModelManage.AiModelFormData>({
    url: '/bedrock-ai/ai-model/detail',
    params: { id }
  })
}

/** 新增 AI 模型 */
export function fetchPostAiModelSubmit(data: Api.AiModelManage.AiModelFormData) {
  return request.post<null>({
    url: '/bedrock-ai/ai-model/submit',
    data
  })
}

/** 修改 AI 模型 */
export function fetchPostAiModelEdit(data: Api.AiModelManage.AiModelFormData) {
  return request.put<null>({
    url: '/bedrock-ai/ai-model/edit',
    data
  })
}

/** 删除 AI 模型 */
export function fetchPostAiModelRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-model/remove',
    params: { id }
  })
}

/** 启用/禁用 AI 模型 */
export function fetchPostAiModelEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-model/enable-status',
    params
  })
}
