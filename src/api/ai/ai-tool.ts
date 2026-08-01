import request from '@/utils/http'

/** 获取 AI 工具组下拉列表 */
export function fetchGetAiToolOptions() {
  return request.get<Api.AiToolManage.AiToolOption[]>({
    url: '/bedrock-ai/ai-tool/options',
    crypto: true
  })
}
