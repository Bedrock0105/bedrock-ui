import request from '@/utils/http'
// 获取日志列表
export function fetchGetOperationList(params: Api.OperationManage.OperationSearchPageParams) {
  return request.get<Api.OperationManage.OperationConfigPage>({
    url: '/bedrock-log/log-operation/page',
    params,
    crypto: true
  })
}

// 获取日志详情
export function fetchGetOperationDetail(id: string) {
  return request.get<Api.OperationManage.OperationFormData>({
    url: '/bedrock-log/log-operation/detail',
    params: { id },
    crypto: true
  })
}
