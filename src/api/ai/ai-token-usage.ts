/**
 * AI Token 用量 API
 * <p>对应后端 {@code /bedrock-ai/ai-token-usage} 控制器</p>
 */
import request from '@/utils/http'

/** 分页查询 Token 用量列表（管理端表格） */
export function fetchGetAiTokenUsageList(
  params: Api.AiTokenUsageManage.AiTokenUsageSearchPageParams
) {
  return request.get<Api.AiTokenUsageManage.AiTokenUsagePage>({
    url: '/bedrock-ai/ai-token-usage/list-page',
    params,
    crypto: true
  })
}

/** 查询单条 Token 用量详情（详情弹窗） */
export function fetchGetAiTokenUsageDetail(id: string) {
  return request.get<Api.AiTokenUsageManage.AiTokenUsageDetail>({
    url: '/bedrock-ai/ai-token-usage/detail',
    params: { id },
    crypto: true
  })
}

/** 获取 Token 用量统计概览（工作台 Dashboard 卡片与图表） */
export function fetchGetAiTokenUsageStats() {
  return request.get<Api.AiTokenUsageManage.AiTokenUsageStats>({
    url: '/bedrock-ai/ai-token-usage/stats',
    crypto: true
  })
}
