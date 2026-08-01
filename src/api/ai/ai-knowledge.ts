import request from '@/utils/http'

/** 获取知识库无分页列表（下拉/选择用） */
export function fetchGetAiKnowledgeSelectList(
  params?: Partial<Pick<Api.AiKnowledgeManage.AiKnowledgeListItem, 'status' | 'knowledgeName'>>
) {
  return request.get<Api.AiKnowledgeManage.AiKnowledgeListItem[]>({
    url: '/bedrock-ai/ai-knowledge/list',
    params,
    crypto: true
  })
}

/** 获取知识库分页列表 */
export function fetchGetAiKnowledgeList(params: Api.AiKnowledgeManage.AiKnowledgeSearchPageParams) {
  return request.get<Api.AiKnowledgeManage.AiKnowledgePage>({
    url: '/bedrock-ai/ai-knowledge/list-page',
    params,
    crypto: true
  })
}

/** 获取知识库详情 */
export function fetchGetAiKnowledgeDetail(id: string) {
  return request.get<Api.AiKnowledgeManage.AiKnowledgeFormData>({
    url: '/bedrock-ai/ai-knowledge/detail',
    params: { id },
    crypto: true
  })
}

/** 新增知识库 */
export function fetchPostAiKnowledgeSubmit(data: Api.AiKnowledgeManage.AiKnowledgeFormData) {
  return request.post<null>({
    url: '/bedrock-ai/ai-knowledge/submit',
    data,
    crypto: true
  })
}

/** 修改知识库 */
export function fetchPostAiKnowledgeEdit(data: Api.AiKnowledgeManage.AiKnowledgeFormData) {
  return request.put<null>({
    url: '/bedrock-ai/ai-knowledge/edit',
    data,
    crypto: true
  })
}

/** 删除知识库 */
export function fetchPostAiKnowledgeRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-knowledge/remove',
    params: { id },
    crypto: true
  })
}

/** 启用/禁用知识库 */
export function fetchPostAiKnowledgeEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-knowledge/enable-status',
    params,
    crypto: true
  })
}

/** 测试向量模型与向量库连接 */
export function fetchTestAiKnowledgeVectorStore(params: { modelId: string; vectorDbId: string }) {
  return request.get<unknown>({
    url: '/bedrock-ai/ai-knowledge/test-vector-store',
    params,
    crypto: true
  })
}
