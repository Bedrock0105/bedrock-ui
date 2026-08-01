import request from '@/utils/http'
import { useUserStore } from '@/store/modules/user'
import { BaseResponse } from '@/types'

/** 获取聊天会话列表（默认 CHAT，避免混入图片会话） */
export function fetchGetAiChatRecordList() {
  return request.get<Api.AiChat.AiChatRecordListItem[]>({
    url: '/bedrock-ai/ai-chat-record/list',
    params: { chatType: 'CHAT' },
    crypto: true
  })
}

/** 管理端：租户内全员会话分页 */
export function fetchGetAiChatRecordAdminListPage(
  params: Api.AiChatHistoryManage.AiChatRecordAdminSearchPageParams
) {
  return request.get<Api.AiChatHistoryManage.AiChatRecordAdminPage>({
    url: '/bedrock-ai/ai-chat-record/admin/list-page',
    params,
    crypto: true
  })
}

/** 管理端：会话详情 */
export function fetchGetAiChatRecordAdminDetail(id: string) {
  return request.get<Api.AiChatHistoryManage.AiChatRecordAdminDetail>({
    url: '/bedrock-ai/ai-chat-record/admin/detail',
    params: { id },
    crypto: true
  })
}

/** 获取聊天会话详情 */
export function fetchGetAiChatRecordDetail(id: string) {
  return request.get<Api.AiChat.AiChatRecordDetail>({
    url: '/bedrock-ai/ai-chat-record/detail',
    params: { id },
    crypto: true
  })
}

/** 编辑聊天会话 */
export function fetchPutAiChatRecordEdit(data: Api.AiChat.AiChatRecordEditForm) {
  return request.put<null>({
    url: '/bedrock-ai/ai-chat-record/edit',
    data,
    crypto: true
  })
}

/** 删除聊天会话 */
export function fetchDelAiChatRecordRemove(id: string) {
  return request.del<null>({
    url: '/bedrock-ai/ai-chat-record/remove',
    params: { id },
    crypto: true
  })
}

/** 置顶/取消置顶聊天会话 */
export function fetchPutAiChatRecordTop(params: { id: string; isTop: number }) {
  return request.put<null>({
    url: '/bedrock-ai/ai-chat-record/top',
    params,
    crypto: true
  })
}

/** 基于角色创建聊天会话 */
export function fetchPostAiChatRecordCreateFromRole(roleId: string) {
  return request.post<Api.AiChat.AiChatRecordDetail>({
    url: '/bedrock-ai/ai-chat-record/create-from-role',
    params: { roleId },
    crypto: true
  })
}

/** 获取会话历史消息列表 */
export function fetchGetAiChatMessageList(recordId: string) {
  return request.get<Api.AiChat.AiChatMessageListItem[]>({
    url: '/bedrock-ai/ai-chat-message/list',
    params: { recordId },
    crypto: true
  })
}

/** 普通聊天 */
export function fetchPostAiChatSend(data: Api.AiChat.AiChatSendParam) {
  return request.post<Api.AiChat.AiChatSendVO>({
    url: '/bedrock-ai/ai-chat-record/send-char',
    data,
    crypto: true
  })
}

/**
 * 流式聊天（fetch + ReadableStream）
 * SSE 默认不支持 POST，使用 fetch 读取 text/event-stream 响应
 */
export async function fetchPostAiChatStream(
  data: Api.AiChat.AiChatSendParam,
  options: Api.AiChat.AiChatStreamOptions
) {
  const userStore = useUserStore()
  const response = await fetch(
    `${import.meta.env.VITE_API_URL}/bedrock-ai/ai-chat-record/send-char-stream`,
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
