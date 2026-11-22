import request from '@/utils/http'

/** 错误日志分页列表 */
export function fetchGetErrorLogList(params: Api.ErrorLogManage.ErrorLogSearchPageParams) {
  return request.get<Api.ErrorLogManage.ErrorLogPage>({
    url: '/bedrock-log/log-error/page',
    params,
    crypto: true
  })
}

/** 错误日志详情 */
export function fetchGetErrorLogDetail(id: string) {
  return request.get<Api.ErrorLogManage.ErrorLogFormData>({
    url: '/bedrock-log/log-error/detail',
    params: { id },
    crypto: true
  })
}
