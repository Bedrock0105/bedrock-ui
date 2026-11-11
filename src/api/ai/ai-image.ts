import request from '@/utils/http'

/** 图片生成 */
export function fetchPostAiGenerateImage(data: Api.AiPainting.AiImageParam) {
  return request.post<Api.AiPainting.AiImageResult>({
    url: '/bedrock-ai/ai-chat-record/generate-image',
    data,
    timeout: 120000, // 图片生成较慢，单独放宽至 120s,
    crypto: true
  })
}

/** 图片生成历史会话列表 */
export function fetchGetAiImageRecordList() {
  return request.get<Api.AiChat.AiChatRecordListItem[]>({
    url: '/bedrock-ai/ai-chat-record/list',
    params: { chatType: 'IMAGE' },
    crypto: true
  })
}
