import request from '@/utils/http'

/** 手动创建知识库文档 */
export function fetchPostAiKnowledgeDocCreate(
  data: Api.AiKnowledgeDocManage.AiKnowledgeDocCreateData
) {
  return request.post<null>({
    url: '/bedrock-ai/ai-knowledge-doc/create',
    data,
    crypto: true
  })
}

/** 上传文件批量入库 */
export function fetchPostAiKnowledgeDocSubmit(
  data: Api.AiKnowledgeDocManage.AiKnowledgeDocUploadData
) {
  return request.post<null>({
    url: '/bedrock-ai/ai-knowledge-doc/submit',
    data,
    crypto: true
  })
}

/** 修改文档标题 */
export function fetchPutAiKnowledgeDocEdit(data: { id: string; docTitle: string }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-knowledge-doc/edit',
    data,
    crypto: true
  })
}

/** 删除文档 */
export function fetchDelAiKnowledgeDocRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-knowledge-doc/remove',
    params: { id },
    crypto: true
  })
}

/** 文档详情 */
export function fetchGetAiKnowledgeDocDetail(id: string) {
  return request.get<Api.AiKnowledgeDocManage.AiKnowledgeDocDetail>({
    url: '/bedrock-ai/ai-knowledge-doc/detail',
    params: { id },
    crypto: true
  })
}

/** 文档列表 */
export function fetchGetAiKnowledgeDocList(
  params: Api.AiKnowledgeDocManage.AiKnowledgeDocSearchParams
) {
  return request.get<Api.AiKnowledgeDocManage.AiKnowledgeDocListItem[]>({
    url: '/bedrock-ai/ai-knowledge-doc/list',
    params,
    crypto: true
  })
}

/** 启用/禁用文档 */
export function fetchPutAiKnowledgeDocEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-knowledge-doc/enable-status',
    params,
    crypto: true
  })
}

/** 拆分单个文档（预览） */
export function fetchPostAiKnowledgeDocSeparateDoc(
  data: Api.AiKnowledgeDocManage.AiKnowledgeDocSeparateData
) {
  return request.post<Api.AiKnowledgeDocManage.SeparateDocumentItem[]>({
    url: '/bedrock-ai/ai-knowledge-doc/separate-doc',
    data,
    crypto: true
  })
}

/** 拆分多个文档（预览） */
export function fetchPostAiKnowledgeDocSeparateDocs(
  data: Api.AiKnowledgeDocManage.AiKnowledgeDocSeparateData
) {
  return request.post<Api.AiKnowledgeDocManage.SeparateDocumentItem[][]>({
    url: '/bedrock-ai/ai-knowledge-doc/separate-docs',
    data,
    crypto: true
  })
}

/** 重新拆分文档 */
export function fetchPostAiKnowledgeDocAgainSplit(
  data: Api.AiKnowledgeDocManage.AiKnowledgeDocAgainSplitData
) {
  return request.post<null>({
    url: '/bedrock-ai/ai-knowledge-doc/again-split',
    data,
    crypto: true
  })
}
