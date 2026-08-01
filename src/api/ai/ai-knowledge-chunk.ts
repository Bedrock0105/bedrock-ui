import request from '@/utils/http'

/** 新增分片 */
export function fetchPostAiKnowledgeChunkSubmit(
  data: Api.AiKnowledgeChunkManage.AiKnowledgeChunkFormData
) {
  return request.post<null>({
    url: '/bedrock-ai/ai-knowledge-chunk/submit',
    data,
    crypto: true
  })
}

/** 修改分片 */
export function fetchPutAiKnowledgeChunkEdit(
  data: Api.AiKnowledgeChunkManage.AiKnowledgeChunkFormData
) {
  return request.put<null>({
    url: '/bedrock-ai/ai-knowledge-chunk/edit',
    data,
    crypto: true
  })
}

/** 删除分片 */
export function fetchDelAiKnowledgeChunkRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-knowledge-chunk/remove',
    params: { id },
    crypto: true
  })
}

/** 分片详情 */
export function fetchGetAiKnowledgeChunkDetail(id: string) {
  return request.get<Api.AiKnowledgeChunkManage.AiKnowledgeChunkDetail>({
    url: '/bedrock-ai/ai-knowledge-chunk/detail',
    params: { id },
    crypto: true
  })
}

/** 分片列表 */
export function fetchGetAiKnowledgeChunkList(
  params: Api.AiKnowledgeChunkManage.AiKnowledgeChunkSearchParams
) {
  return request.get<Api.AiKnowledgeChunkManage.AiKnowledgeChunkListItem[]>({
    url: '/bedrock-ai/ai-knowledge-chunk/list',
    params,
    crypto: true
  })
}

/** 启用/禁用分片 */
export function fetchPutAiKnowledgeChunkEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-knowledge-chunk/enable-status',
    params,
    crypto: true
  })
}

/** 召回测试 */
export function fetchPostAiKnowledgeChunkSearch(
  data: Api.AiKnowledgeChunkManage.AiKnowledgeChunkSearchData
) {
  return request.post<Api.AiKnowledgeChunkManage.AiKnowledgeChunkSearchResult[]>({
    url: '/bedrock-ai/ai-knowledge-chunk/search',
    data,
    crypto: true
  })
}
