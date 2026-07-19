import request from '@/utils/http'

/** 获取 MCP 配置分页列表 */
export function fetchGetAiMcpList(params: Api.AiMcpManage.AiMcpSearchPageParams) {
  return request.get<Api.AiMcpManage.AiMcpPage>({
    url: '/bedrock-ai/ai-mcp/list-page',
    params
  })
}

/** 获取 MCP 配置详情 */
export function fetchGetAiMcpDetail(id: string) {
  return request.get<Api.AiMcpManage.AiMcpFormData>({
    url: '/bedrock-ai/ai-mcp/detail',
    params: { id }
  })
}

/** 新增 MCP 配置 */
export function fetchPostAiMcpSubmit(data: Api.AiMcpManage.AiMcpFormData) {
  return request.post<null>({
    url: '/bedrock-ai/ai-mcp/submit',
    data
  })
}

/** 修改 MCP 配置 */
export function fetchPostAiMcpEdit(data: Api.AiMcpManage.AiMcpFormData) {
  return request.put<null>({
    url: '/bedrock-ai/ai-mcp/edit',
    data
  })
}

/** 删除 MCP 配置 */
export function fetchPostAiMcpRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-mcp/remove',
    params: { id }
  })
}

/** 启用/禁用 MCP 配置 */
export function fetchPostAiMcpEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-mcp/enable-status',
    params
  })
}

/** 获取已启用的 MCP 列表（角色/会话下拉） */
export function fetchGetAiMcpOptions() {
  return request.get<Api.AiMcpManage.AiMcpListItem[]>({
    url: '/bedrock-ai/ai-mcp/list',
    params: { status: 1 }
  })
}

/** 连通性测试：拉取 tools，不注册 */
export function fetchPostAiMcpTest(data: Api.AiMcpManage.AiMcpFormData) {
  return request.post<Api.AiMcpManage.AiMcpToolItem[]>({
    url: '/bedrock-ai/ai-mcp/test',
    data
  })
}
