import request from '@/utils/http'
/**发送短信，通过 headers.smsConfigCode 指定配置 */
export function fetchPostSmsSend(
  data: Api.SmsConfigManage.SmsSendParam,
  headers: Record<string, string>
) {
  return request.post<{ success: boolean; code: number; msg: string }>({
    url: '/bedrock-resource/sms/send',
    data,
    headers,
    crypto: true
  })
}
