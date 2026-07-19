import { OperateTypeEnum, ModelEnum } from '@/enums/websocketEnum'
// 定义消息类型（根据实际业务扩展）
export type ResultMessage = {
  /**
   * 标识 操作类型不能为空
   */
  operateType: OperateTypeEnum
  /**
   * 操作模块 不能为空
   */
  model: ModelEnum
  /**
   * 订阅的功能
   * 如果为空则是条件内在线的用户都发送，
   * 如果不为空则是条件内并且订阅的在线用户进行发送
   * 条件内是指发送的人员范围
   */
  messageType?: string
  /**
   * 消息体
   */
  data: string | Record<string, any> | number | boolean | null
}
// 定义发送消息类型（根据实际业务扩展）
export type SendMessage = {
  /**
   * 标识 操作类型不能为空
   */
  operateType: OperateTypeEnum
  /**
   * 操作模块 不能为空
   */
  model: ModelEnum
  /**
   * 消息体
   */
  data: string | Record<string, any> | number | boolean | null
}
// 定义消费者结构：{ 唯一key, 回调函数 }

/** 消息接收函数 */
export type Consumer = (message: ResultMessage) => void
export type ConsumerItem = {
  key: symbol
  callback: Consumer
}
// 定义连接状态类型
export type WsStatus = 'CONNECTING' | 'OPEN' | 'CLOSING' | 'CLOSED'

// 主线程与worker通信的消息类型
export type WorkerMessage =
  | { type: 'INIT' }
  | { type: 'SEND'; message: SendMessage }
  | { type: 'REGISTER' }
  | { type: 'UNREGISTER' }
  | { type: 'CLOSE' }

// worker发送给主线程的消息类型
export type ClientMessage =
  | { type: 'MESSAGE'; data: ResultMessage }
  | { type: 'STATUS'; status: WsStatus }
  | { type: 'ERROR'; error: string }
  | { type: 'PING'; timestamp: number }
