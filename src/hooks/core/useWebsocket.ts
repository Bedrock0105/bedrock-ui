import type { ConsumerItem, ResultMessage, SendMessage, Consumer } from '@/types/common'
import { useUserStore } from '@/store/modules/user'
import WebSocketClient from '@/utils/socket'

/**websocket相关 */
const { VITE_WEBSOCKET_URL } = import.meta.env
const userStore = useUserStore()
//重连间隔（毫秒，默认 3000）
const reconnectInterval: number = 30000
//心跳间隔（毫秒，默认 3000）
const pingInterval: number = 30000
/** 最大重连次数（默认 最大） */
const maxReconnectCount = Number.MAX_VALUE

export function useWebsocket() {
  //消费者列表
  const consumer: ConsumerItem[] = []

  const wsClient: Ref<WebSocketClient | null> = ref(null) // websocket实例
  const isConnected = ref(false) /**是否已连接 */
  // 用于清理 watch 的函数
  let stopWatchConnection: (() => void) | null = null
  let stopWatchToken: (() => void) | null = null

  // 监听 token、用户ID、tokenType 变化
  stopWatchToken = watch(
    [() => userStore.accessToken, () => userStore.tokenType, () => userStore.getUserInfo?.id],
    ([newToken, newTokenType, newUserId], [oldToken, oldTokenType, oldUserId]) => {
      // 只有值实际变化时才处理（避免初始化时误触发）
      if (newToken !== oldToken || newTokenType !== oldTokenType || newUserId !== oldUserId) {
        closeWebsocket()
      }
      if (newToken && newUserId && newTokenType) {
        // 延迟初始化，避免 token 未完全更新导致连接失败
        setTimeout(initWebsocket, 3000)
      }
    },
    { immediate: false }
  ) // 不立即触发（初始化由用户手动调用 initWebsocket）
  const getWsUrl = () => {
    const userInfo = userStore.getUserInfo
    const accessToken = userStore.accessToken
    const tokenType = userStore.tokenType

    // 非空判断，避免报错
    if (!userInfo?.id || !accessToken || !tokenType) {
      throw new Error('WebSocket 连接失败：缺少用户信息或 Token')
    }
    const protocol = location.protocol === 'https:' ? 'wss' : 'ws'
    return `${protocol}://${location.host}${VITE_WEBSOCKET_URL}${userInfo.id}?Authorization=${tokenType} ${accessToken}`
  }
  /**消费消息 */
  const startConsumer = (val: ResultMessage) => {
    consumer.forEach((item) => {
      try {
        item.callback(val)
      } catch (error) {
        console.error('消费者处理消息时发生错误：', error)
      }
    })
  }
  const initWebsocket = () => {
    if (wsClient.value) {
      wsClient.value.close()
    }
    wsClient.value = new WebSocketClient({
      url: getWsUrl(),
      pingBodyHandler: () =>
        `{ "operateType": "PING", "model": "WEBSOCKET", "data": ${Date.now()} }`,
      reconnectInterval: reconnectInterval,
      maxReconnectAttempts: maxReconnectCount,
      heartbeatInterval: pingInterval,
      messageHandler: (event) => {
        try {
          // 后端返回 JSON 格式消息
          const msg: ResultMessage = JSON.parse(event.data)
          startConsumer(msg)
        } catch (e) {
          console.error('解析 WebSocket 消息失败', e)
        }
      }
    })
    wsClient.value.init()
    // 监听连接状态变化
    stopWatchConnection = watch(
      () => wsClient.value?.isWebSocketConnected,
      (connected) => {
        isConnected.value = connected || false
      },
      { immediate: true }
    )
  }
  /**
   * 关闭 WebSocket 连接
   */
  const closeWebsocket = () => {
    if (wsClient.value) {
      wsClient.value.close()
    }
  }
  /**发送消息 */
  const send = (message: SendMessage) => {
    if (wsClient.value) {
      wsClient.value.send(JSON.stringify(message))
    }
  }
  /**
   * 添加消费者
   * @param callback 消息处理回调
   * @returns 唯一key（用于移除该回调）
   */
  const on = (callback: Consumer): symbol => {
    // 生成唯一key（Symbol保证唯一性）
    const key = Symbol('ws-consumer-key')
    consumer.push({ key, callback })
    return key // 返回key，供off使用
  }
  /**
   * 移除消费者（支持两种方式）
   * @param keyOrCallback 唯一key（推荐）或回调函数（仅命名函数有效）
   * @returns 是否移除成功
   */
  const off = (keyOrCallback: symbol | Consumer): boolean => {
    // 查找目标索引
    const index = consumer.findIndex((item) => {
      // 若传入的是key，直接匹配；若传入的是函数，匹配回调引用
      return typeof keyOrCallback === 'symbol'
        ? item.key === keyOrCallback
        : item.callback === keyOrCallback
    })

    if (index !== -1) {
      consumer.splice(index, 1)
      return true
    }
    return false
  }
  /** 清空所有消费者 */
  const clearConsumers = () => {
    consumer.length = 0
  }

  /**
   * 页面卸载时清理连接
   */
  onUnmounted(() => {
    closeWebsocket()
    wsClient.value = null
    // 清理 watch
    if (stopWatchConnection) {
      stopWatchConnection()
      stopWatchConnection = null
    }
    if (stopWatchToken) {
      stopWatchToken()
      stopWatchToken = null
    }

    isConnected.value = false
  })
  return { isConnected, initWebsocket, send, on, off, clearConsumers, closeWebsocket }
}
