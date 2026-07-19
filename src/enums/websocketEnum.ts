// 操作类型
export enum OperateTypeEnum {
  /**
   *
   * 用于心跳监测
   */
  PING = 'PING',
  /**
   * 订阅
   * 订阅的时候 ，订阅定义的功能不能和其他的功能一样否则会冲突
   */
  SUBSCRIBE = 'SUBSCRIBE',
  /**
   * 取消订阅
   */
  UNSUBSCRIBE = 'UNSUBSCRIBE',
  /**
   * 消息
   */
  ONMESSAGE = 'ONMESSAGE'
}

// 操作模块
export enum ModelEnum {
  /**
   * websocket模块
   */
  WEBSOCKET = 'WEBSOCKET'
}
