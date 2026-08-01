import request from '@/utils/http'
/**发送邮件，通过 headers.emailConfigCode 指定配置 */
export function fetchPostEmailSend(
  data: Api.EmailConfigManage.EmailSendParam,
  headers: Record<string, string>
) {
  return request.post<{ success: boolean; code: number; msg: string }>({
    url: '/bedrock-resource/email/send',
    data,
    headers,
    crypto: true
  })
}
