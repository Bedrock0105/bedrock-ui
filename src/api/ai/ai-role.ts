import request from '@/utils/http'

/** 获取 AI 角色无分页列表 */
export function fetchGetAiRoleSelectList(
  params?: Partial<Pick<Api.AiRoleManage.AiRoleListItem, 'status' | 'roleName'>>
) {
  return request.get<Api.AiRoleManage.AiRoleListItem[]>({
    url: '/bedrock-ai/ai-role/list',
    params,
    crypto: true
  })
}

/** 获取 AI 角色分页列表 */
export function fetchGetAiRoleList(params: Api.AiRoleManage.AiRoleSearchPageParams) {
  return request.get<Api.AiRoleManage.AiRolePage>({
    url: '/bedrock-ai/ai-role/list-page',
    params,
    crypto: true
  })
}

/** 获取 AI 角色详情 */
export function fetchGetAiRoleDetail(id: string) {
  return request.get<Api.AiRoleManage.AiRoleFormData>({
    url: '/bedrock-ai/ai-role/detail',
    params: { id },
    crypto: true
  })
}

/** 新增 AI 角色 */
export function fetchPostAiRoleSubmit(data: Api.AiRoleManage.AiRoleFormData) {
  return request.post<null>({
    url: '/bedrock-ai/ai-role/submit',
    data,
    crypto: true
  })
}

/** 修改 AI 角色 */
export function fetchPostAiRoleEdit(data: Api.AiRoleManage.AiRoleFormData) {
  return request.put<null>({
    url: '/bedrock-ai/ai-role/edit',
    data,
    crypto: true
  })
}

/** 删除 AI 角色 */
export function fetchPostAiRoleRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-role/remove',
    params: { id },
    crypto: true
  })
}

/** 启用/禁用 AI 角色 */
export function fetchPostAiRoleEnableStatus(params: { id: string; status: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-role/enable-status',
    params,
    crypto: true
  })
}
