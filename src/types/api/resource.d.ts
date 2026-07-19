/**
 * namespace: Api
 *
 * 所有接口相关类型定义
 * 在.vue文件使用会报错，需要在 eslint.config.mjs 中配置 globals: { Api: 'readonly' }
 */

declare namespace Api {
  namespace OssManage {
    /**
     * 文件上传结果
     */
    interface OssResultFile {
      /**文件路径 ： upload/2023/07/05/file.png */
      filePath: string
      /**文件原始名称 : fileName.png */
      originalName: string
      /**文件访问地址 ： http://localhost:8080/bucket/upload/2023/07/05/file.png */
      url: string
      /***文件对象名称 ： file.png */
      objectName: string
      /**文件存储桶名称:  bucket */
      bucketName: string
      /** 文件存储桶路径:  bucket/upload/2023/07/05/file.png */
      halfPath: string
    }
  }
  namespace OssConfigManage {
    /** 参数配置列表 */
    type OssConfigPage = Api.Common.PaginatedResponse<OssConfigListItem>
    /** 参数配置列表项 */
    interface OssConfigListItem {
      /**参数id */
      id: string
      /**
       * 配置名称（如：生产环境-用户头像OSS）
       */
      configName: string

      /**
       * 配置编码（唯一标识，如：PROD_AVATAR_OSS，用于代码中调用）
       */
      configCode: string

      /**
       * OSS服务商
       */
      serviceProvider: string

      /**
       * OSS访问端点（如阿里云：oss-cn-beijing.aliyuncs.com；内网端点需注明）
       */
      endpoint: string

      /**
       * 访问密钥ID（AK，非敏感但需权限控制）
       */
      accessKey: string

      /**
       * 访问密钥密钥（SK，敏感信息，需加密存储）
       */
      secretKey: string

      /**
       * OSS存储桶名称（Bucket Name，全局唯一）
       */
      bucketName: string

      /**
       * 存储桶地域（如：cn-beijing/cn-shanghai/ap-hongkong）
       */
      bucketRegion: string

      /**
       * 文件存储路径前缀（如：avatar/2025/，避免文件混乱）
       */
      prefixPath: string

      /**
       * 公开访问URL 默认是 endpoint
       */
      publicUrl: string

      /**
       * 配置状态（1=启用，0=禁用，下线时设为0）
       */
      status: number

      /**
       * 备注
       */
      remark: string
    }
    /**提交表单 */
    type OssConfigFormData = OssConfigListItem
    /** 搜索参数 */
    type OssConfigSearchPageParams = Partial<
      Pick<OssConfigListItem, 'configName' | 'configCode' | 'serviceProvider'> &
        Api.Common.CommonSearchParams
    >
  }
  namespace SmsConfigManage {
    /** 短信配置分页列表 */
    type SmsConfigPage = Api.Common.PaginatedResponse<SmsConfigListItem>
    /** 短信配置列表项 */
    interface SmsConfigListItem {
      /**配置id */
      id: string
      /**
       * 配置名称
       */
      configName: string
      /**
       * 配置编码（唯一标识，用于代码中调用）
       */
      configCode: string
      /**
       * 短信服务商
       */
      serviceProvider: string
      /**短信 API 账号 */
      apiKey?: string
      /**短信 API 密钥 */
      apiSecret?: string
      /**短信签名 */
      signature: string
      /**短信模板 ID */
      templateId: string
      /**服务端点 */
      endpoint?: string
      /**服务地域 */
      region?: string
      /**短信应用 AppId（腾讯云） */
      appId?: string
      /**短信通道号（华为云） */
      sender?: string
      /**
       * 配置状态（1=启用，0=禁用）
       */
      status: number
      /**备注 */
      remark: string
    }
    /**提交表单 */
    type SmsConfigFormData = SmsConfigListItem
    /** 搜索参数 */
    type SmsConfigSearchPageParams = Partial<
      Pick<SmsConfigListItem, 'configName' | 'configCode' | 'serviceProvider'> &
        Api.Common.CommonSearchParams
    >
    /** 短信发送参数 */
    interface SmsSendParam {
      /**接收手机号 */
      phone: string
      /**模板参数 */
      params?: Record<string, any>
    }
  }
  namespace EmailConfigManage {
    /** 邮件配置分页列表 */
    type EmailConfigPage = Api.Common.PaginatedResponse<EmailConfigListItem>
    /** 邮件配置列表项 */
    interface EmailConfigListItem {
      /**配置id */
      id: string
      /**
       * 配置名称
       */
      configName: string
      /**
       * 配置编码（唯一标识，用于代码中调用）
       */
      configCode: string
      /**
       * 邮件服务商
       */
      serviceProvider: string
      /**协议 */
      protocol?: string
      /**SMTP服务器 */
      smtpServer: string
      /**SMTP端口号 */
      smtpPort: number
      /**加密类型(1.SSL 2.TLS) */
      encyType?: number
      /**账户验证(0.否 1.是) */
      accountAuth?: number
      /**用户名 */
      username: string
      /**密码/授权码 */
      password?: string
      /**
       * 配置状态（1=启用，0=禁用）
       */
      status: number
      /**备注 */
      remark: string
    }
    /**提交表单 */
    type EmailConfigFormData = EmailConfigListItem
    /** 搜索参数 */
    type EmailConfigSearchPageParams = Partial<
      Pick<EmailConfigListItem, 'configName' | 'configCode' | 'serviceProvider'> &
        Api.Common.CommonSearchParams
    >
    /** 邮件发送参数 */
    interface EmailSendParam {
      /**接收人邮箱 */
      to: string
      /**邮件主题 */
      subject: string
      /**邮件内容 */
      content: string
      /**是否为HTML */
      isHtml?: boolean
    }
  }
}
