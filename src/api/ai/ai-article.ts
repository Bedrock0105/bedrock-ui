import { useUserStore } from '@/store/modules/user'
import { BaseResponse } from '@/types'
import request from '@/utils/http'

/** 文章写作分组列表 */
export function fetchGetAiArticleRecordList() {
  return request.get<Api.AiChat.AiChatRecordListItem[]>({
    url: '/bedrock-ai/ai-chat-record/list',
    params: { chatType: 'ARTICLE' },
    crypto: true
  })
}

/**
 * 文章写作流式生成（fetch + ReadableStream）
 */
export async function fetchPostAiGenerateArticleStream(
  data: Api.AiArticle.AiArticleParam,
  options: Api.AiChat.AiChatStreamOptions
) {
  const userStore = useUserStore()
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/bedrock-ai/ai-chat-record/generate-article-stream`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        Authorization: `${userStore.tokenType} ${userStore.accessToken}`,
        'X-Tenant-Id': userStore.getTenantID
      },
      body: JSON.stringify(data),
      signal: options.signal
    }
  )

  if (!response.ok) {
    throw new Error(`请求失败: ${response.status}`)
  }

  const reader = response.body?.getReader()
  if (!reader) {
    throw new Error('无法读取响应流')
  }

  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const events = buffer.split('\n\n')
      buffer = events.pop() || ''

      for (const event of events) {
        const line = event
          .split('\n')
          .map((item) => item.trim())
          .find((item) => item.startsWith('data:'))
        if (!line) continue

        const jsonStr = line.slice(5).trim()
        if (!jsonStr) continue

        const result = JSON.parse(jsonStr) as BaseResponse<Api.AiChat.AiChatSendVO>
        if (result.data?.content !== undefined) {
          options.onMessage(result.data)
        }
      }
    }
    options.onDone?.()
  } catch (error) {
    if ((error as Error).name !== 'AbortError') {
      options.onError?.(error as Error)
      throw error
    }
  } finally {
    reader.releaseLock()
  }
}
