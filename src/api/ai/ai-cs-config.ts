import { useUserStore } from '@/store/modules/user'
import { BaseResponse } from '@/types'
import request from '@/utils/http'

/** 管理端：本租户 AI 客服配置详情 */
export function fetchGetAiCsConfigDetail() {
  return request.get<Api.AiCsConfigManage.AiCsConfigDetail | null>({
    url: '/bedrock-ai/ai-cs-config/detail',
    crypto: true
  })
}

/** 管理端：保存本租户 AI 客服配置 */
export function fetchPostAiCsConfigSave(data: Api.AiCsConfigManage.AiCsConfigSaveForm) {
  return request.post<null>({
    url: '/bedrock-ai/ai-cs-config/save',
    data,
    crypto: true
  })
}

/** 浮窗：运行时配置（与 detail 同结构；未启用则 enabled=false） */
export function fetchGetAiCsConfigRuntime() {
  return request.get<Api.AiCsConfigManage.AiCsConfigDetail>({
    url: '/bedrock-ai/ai-cs-config/runtime',
    crypto: true
  })
}

/** 客服会话列表（chatType=CUSTOMER_SERVICE；首条即最近会话） */
export function fetchGetAiCsRecordList() {
  return request.get<Api.AiChat.AiChatRecordListItem[]>({
    url: '/bedrock-ai/ai-chat-record/list',
    params: { chatType: 'CUSTOMER_SERVICE' },
    crypto: true
  })
}

/**
 * AI 客服流式聊天（独立入口；id 为空则后端按客服配置新建会话）
 */
export async function fetchPostAiCsStream(
  data: Api.AiCsConfigManage.AiCsSendParam,
  options: Api.AiChat.AiChatStreamOptions
) {
  const userStore = useUserStore()
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/bedrock-ai/ai-chat-record/send-cs-stream`,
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
    throw new Error(`流式请求失败: ${response.status}`)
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
