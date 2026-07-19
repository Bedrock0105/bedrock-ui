import request from '@/utils/http'

/** 获取向量数据库配置无分页列表 */
export function fetchGetAiVectorDbSelectList(
  params?: Partial<Pick<Api.AiVectorDbManage.AiVectorDbListItem, 'status' | 'dbName'>>
) {
  return request.get<Api.AiVectorDbManage.AiVectorDbListItem[]>({
    url: '/bedrock-ai/ai-vector-db/list',
    params
  })
}

/** 获取向量数据库配置分页列表 */
export function fetchGetAiVectorDbList(params: Api.AiVectorDbManage.AiVectorDbSearchPageParams) {
  return request.get<Api.AiVectorDbManage.AiVectorDbPage>({
    url: '/bedrock-ai/ai-vector-db/list-page',
    params
  })
}

/** 获取向量数据库配置详情 */
export function fetchGetAiVectorDbDetail(id: string) {
  return request.get<Api.AiVectorDbManage.AiVectorDbFormData>({
    url: '/bedrock-ai/ai-vector-db/detail',
    params: { id }
  })
}

/** 新增向量数据库配置 */
export function fetchPostAiVectorDbSubmit(data: Api.AiVectorDbManage.AiVectorDbFormData) {
  return request.post<null>({
    url: '/bedrock-ai/ai-vector-db/submit',
    data
  })
}

/** 修改向量数据库配置 */
export function fetchPostAiVectorDbEdit(data: Api.AiVectorDbManage.AiVectorDbFormData) {
  return request.put<null>({
    url: '/bedrock-ai/ai-vector-db/edit',
    data
  })
}

/** 删除向量数据库配置 */
export function fetchPostAiVectorDbRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-vector-db/remove',
    params: { id }
  })
}

/** 启用/禁用向量数据库配置 */
export function fetchPostAiVectorDbEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-vector-db/enable-status',
    params
  })
}
