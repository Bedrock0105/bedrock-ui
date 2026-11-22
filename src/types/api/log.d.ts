/**
 * namespace: Api
 *
 * 所有接口相关类型定义
 * 在.vue文件使用会报错，需要在 eslint.config.mjs 中配置 globals: { Api: 'readonly' }
 */

declare namespace Api {
  /** 错误日志 */
  namespace ErrorLogManage {
    type ErrorLogPage = Api.Common.PaginatedResponse<ErrorLogListItem>

    interface ErrorLogListItem {
      id: string
      /** 异常类名 */
      exceptionName: string
      /** 异常消息 */
      exceptionMessage: string
      serviceName: string
      serverIp: string
      env: string
      remoteIp: string
      requestUrl: string
      requestType: string
      createTime: string
    }

    type ErrorLogFormData = ErrorLogListItem & {
      stackTrace: string
      userAgent: string
      tenantId: string
    }

    type ErrorLogSearchPageParams = Partial<
      Pick<
        ErrorLogListItem,
        | 'exceptionName'
        | 'exceptionMessage'
        | 'serviceName'
        | 'serverIp'
        | 'remoteIp'
        | 'requestUrl'
        | 'requestType'
        | 'env'
      > & { startTime: string; endTime: string }
    > &
      Api.Common.CommonSearchParams
  }

  namespace OperationManage {
    /** 分页列表 */
    type OperationConfigPage = Api.Common.PaginatedResponse<OssConfigListItem>
    /** 列表响应 */
    interface OperationListItem {
      /**
       * 主键id
       */
      id: string

      /**
       * 保存的操作日志的类型，比如：订单类型、商品类型
       */
      type: string

      /**
       * 日志的子类型，
       */
      subType: string

      /**
       * 执行时间(毫秒)
       */
      duration: number

      /**
       * 日志内容
       */
      action: string

      /**
       * 用户姓名
       */
      userName: string

      //---------------2. 日志基础属性（通用必录）------------------

      /**
       * 服务名称
       */
      serviceName: string

      /**
       * 服务器ip (192.168.1.5:7006)
       */
      serverIp: string

      /**
       * 环境
       */
      env: string

      //---------------3. 操作人/上下文信息-----------

      /**
       * 操作IP地址
       */
      remoteIp: string

      //------------------------4.1 接口请求场景--------------------

      /**
       * 请求地址 （如/api/order/create）
       */
      requestUrl: string

      /**
       * 请求方式 （GET/POST/PUT/DELETE）
       */
      requestType: string

      /**
       * 创建时间
       */
      createTime: string
    }

    type OperationFormData = OperationListItem & {
      extra: string
      userAgent: string
      method: string
      requestParam: string
    }
    /** 搜索参数 */
    type OperationSearchPageParams = Partial<
      Pick<
        OperationListItem,
        | 'type'
        | 'subType'
        | 'userName'
        | 'serviceName'
        | 'serverIp'
        | 'remoteIp'
        | 'requestUrl'
        | 'requestType'
      > & { startTime: string; endTime: string }
    > &
      Api.Common.CommonSearchParams
  }
}
