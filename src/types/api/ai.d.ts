/**
 * namespace: Api
 *
 * AI 模块接口相关类型定义
 * 在 .vue 文件使用会报错，需要在 eslint.config.mjs 中配置 globals: { Api: 'readonly' }
 */

declare namespace Api {
  /** API Key 配置管理 */
  namespace AiApiKeyManage {
    /** API Key 配置列表项 */
    interface AiApiKeyListItem {
      /** 主键 id（bedrock_ai_api_key.id） */
      id: string
      /** 配置名称 */
      keyName: string
      /** 厂商平台枚举名 */
      platform: string
      /** 自定义 API 地址 */
      baseUrl?: string
      /** API 半路径（相对 Base URL） */
      apiPath?: string
      /** 状态：1=启用，0=禁用 */
      status: number
      /** 描述 */
      remark?: string
    }

    /** API Key 配置表单 */
    interface AiApiKeyFormData {
      id?: string
      /** 配置名称 */
      keyName: string
      /** 厂商 API Key 密钥 */
      apiKey: string
      /** 厂商平台枚举名 */
      platform: string
      /** 自定义 API 地址，非必填 */
      baseUrl?: string
      /** API 半路径（相对 Base URL），非必填 */
      apiPath?: string
      /** 描述 */
      remark?: string
    }

    type AiApiKeyPage = Api.Common.PaginatedResponse<AiApiKeyListItem>
    type AiApiKeySearchPageParams = Partial<
      Pick<AiApiKeyListItem, 'keyName' | 'platform' | 'status'> & Api.Common.CommonSearchParams
    >
  }

  /** MCP 配置管理 */
  namespace AiMcpManage {
    /** MCP 列表项 */
    interface AiMcpListItem {
      id: string
      name: string
      type: string
      url?: string
      status: number
      remark?: string
    }

    /** MCP 表单 */
    interface AiMcpFormData {
      id?: string
      name: string
      type: string
      url?: string
      endpoint?: string
      headers?: Record<string, string>
      stdioServersJson?: string
      clientName?: string
      version?: string
      requestTimeoutSeconds?: number
      remark?: string
    }

    /** 连通性测试返回的 tool */
    interface AiMcpToolItem {
      name?: string
      description?: string
    }

    type AiMcpPage = Api.Common.PaginatedResponse<AiMcpListItem>
    type AiMcpSearchPageParams = Partial<
      Pick<AiMcpListItem, 'name' | 'type' | 'status'> & Api.Common.CommonSearchParams
    >
  }

  /** AI 模型管理 */
  namespace AiModelManage {
    /** AI 模型列表项 */
    interface AiModelListItem {
      /** 主键 id */
      id: string
      /** 关联 bedrock_ai_api_key 表主键 id */
      apiKeyId: string
      /** 关联 API Key 配置名称（列表展示） */
      apiKeyName?: string
      /** 模型显示名称 */
      modelName: string
      /** 模型头像 URL */
      modelAvatar?: string
      /** 模型标识，如 gpt-4o */
      model: string
      /** 厂商平台枚举名 */
      platform: string
      /** 模型类型：CHAT/IMAGE/SPEECH/EMBEDDING */
      modelType: string
      /** 温度，0-1 之间的小数 */
      temperature?: number
      /** 单条回复最大 Token 数量 */
      maxTokens?: number
      /** 上下文最大消息数量 */
      maxMessages?: number
      /** 是否支持多模态图片识别：1=是，0=否（仅对话模型） */
      supportMultimodal?: number
      /** 排序值，越小越靠前 */
      sortOrder?: number
      /** 是否默认模型：1=是，0=否 */
      isDefault?: number
      /** 状态：1=启用，0=禁用 */
      status: number
      /** 描述 */
      remark?: string
    }

    /** AI 模型表单 */
    interface AiModelFormData {
      id?: string
      /** 关联 bedrock_ai_api_key 表主键 id */
      apiKeyId: string
      /** 模型显示名称 */
      modelName: string
      /** 模型头像 URL */
      modelAvatar?: string
      /** 模型标识 */
      model: string
      /** 厂商平台枚举名 */
      platform: string
      /** 模型类型 */
      modelType: string
      /** 温度，0-1 之间的小数 */
      temperature?: number
      /** 单条回复最大 Token 数量 */
      maxTokens?: number
      /** 上下文最大消息数量 */
      maxMessages?: number
      /** 是否支持多模态图片识别：1=是，0=否（仅对话模型） */
      supportMultimodal?: number
      /** 排序值，越小越靠前 */
      sortOrder?: number
      /** 是否默认模型：1=是，0=否 */
      isDefault?: number
      /** 描述 */
      remark?: string
    }

    type AiModelPage = Api.Common.PaginatedResponse<AiModelListItem>
    type AiModelSearchPageParams = Partial<
      Pick<AiModelListItem, 'modelName' | 'model' | 'platform' | 'modelType' | 'status'> &
        Api.Common.CommonSearchParams
    >
  }

  /** AI 角色管理 */
  namespace AiRoleManage {
    /** AI 角色列表项 */
    interface AiRoleListItem {
      /** 主键 id */
      id: string
      /** 角色名称 */
      roleName: string
      /** 角色头像 URL */
      roleAvatar?: string
      /** 角色描述 */
      remark?: string
      /** 默认模型 id */
      modelId?: string
      /** 默认模型名称 */
      modelName?: string
      /** 状态：1=启用，0=禁用 */
      status: number
    }

    /** AI 角色表单 */
    interface AiRoleFormData {
      id?: string
      /** 角色名称 */
      roleName: string
      /** 角色头像 URL */
      roleAvatar?: string
      /** 角色描述 */
      remark?: string
      /** 角色设定（系统提示词） */
      systemPrompt?: string
      /** 默认模型 id */
      modelId?: string
      /** 对话调用配置 */
      chatOptions?: Api.AiChat.AiChatOptions
    }

    type AiRolePage = Api.Common.PaginatedResponse<AiRoleListItem>
    type AiRoleSearchPageParams = Partial<
      Pick<AiRoleListItem, 'roleName' | 'status'> & Api.Common.CommonSearchParams
    >
  }

  /** 租户级 AI 客服配置（无列表单页；对齐后端 AiCsConfigDetailVO） */
  namespace AiCsConfigManage {
    interface AiCsConfigDetail {
      id?: string
      name?: string
      avatar?: string
      remark?: string
      systemPrompt?: string
      modelId?: string
      modelName?: string
      chatOptions?: Api.AiChat.AiChatOptions
      /** 1=启用 0=禁用 */
      status?: number
      /** 浮窗/聊天：未启用或不完整配置为 false */
      enabled?: boolean
    }

    interface AiCsConfigSaveForm {
      id?: string
      name: string
      avatar?: string
      remark?: string
      systemPrompt?: string
      modelId?: string
      chatOptions?: Api.AiChat.AiChatOptions
      status?: number
    }

    /** 客服流式发送（模型取自客服配置，前端可不传 modelId） */
    interface AiCsSendParam {
      /** 会话 id，为空则后端按客服配置新建 */
      id?: string
      content: string
      attachments?: Api.AiChat.UserMessageAttachment[]
    }
  }

  /** AI 工具组 */
  namespace AiToolManage {
    /** AI 工具组下拉项 */
    interface AiToolOption {
      /** 展示名称 */
      label: string
      /** 工具组标识 */
      value: string
    }
  }

  /** Token 用量统计 */
  namespace AiTokenUsageManage {
    /** Token 用量列表项（管理端表格，对应 bedrock_ai_token_usage） */
    interface AiTokenUsageListItem {
      /** 主键 */
      id: string
      /** 会话 id */
      recordId?: string
      /** 用户 id */
      userId?: string
      /** 模型 id */
      modelId?: string
      /** 模型标识 */
      model?: string
      /** API Key id */
      apiKeyId?: string
      /** API Key 名称 */
      apiKeyName?: string
      /** 厂商平台枚举名 */
      platform?: string
      /** 是否流式 */
      stream?: boolean
      /** 输入 token */
      promptTokens?: number
      /** 输出 token */
      completionTokens?: number
      /** 总 token */
      totalTokens?: number
      /** 用量来源：MODEL_REPORTED / LOCAL_ESTIMATED */
      usageSource?: string
      /** 端到端总耗时(ms) */
      totalLatencyMs?: number
      /** 记录时间 */
      createTime?: string
    }

    /** Token 用量详情（含耗时、吞吐等扩展字段） */
    interface AiTokenUsageDetail extends AiTokenUsageListItem {
      /** user 消息 id */
      userMessageId?: string
      /** assistant 消息 id */
      assistantMessageId?: string
      /** 首 token 耗时(ms) */
      firstTokenLatencyMs?: number
      /** 流式生成耗时(ms) */
      streamingDurationMs?: number
      /** 输出吞吐(tokens/s) */
      tokensPerSecond?: number
      /** 请求开始时间 */
      startedAt?: string
      /** 请求结束时间 */
      completedAt?: string
    }

    /** 按模型聚合统计（Dashboard 柱状图） */
    interface AiTokenUsageModelStats {
      model?: string
      /** 调用次数 */
      callCount?: number
      /** 总 token */
      totalTokens?: number
    }

    /** 日趋势（Dashboard 折线图） */
    interface AiTokenUsageTrend {
      /** 统计日期 yyyy-MM-dd */
      statDate?: string
      callCount?: number
      totalTokens?: number
    }

    /** 统计概览（Dashboard 卡片 + 图表） */
    interface AiTokenUsageStats {
      /** 累计调用次数 */
      totalCalls?: number
      /** 累计总 token */
      totalTokens?: number
      totalPromptTokens?: number
      totalCompletionTokens?: number
      /** 今日调用次数 */
      todayCalls?: number
      /** 今日总 token */
      todayTokens?: number
      /** 按模型 TOP10 */
      modelStats?: AiTokenUsageModelStats[]
      /** 近 7 日趋势 */
      trends?: AiTokenUsageTrend[]
    }

    type AiTokenUsagePage = Api.Common.PaginatedResponse<AiTokenUsageListItem>
    /** 列表搜索参数 */
    type AiTokenUsageSearchPageParams = Partial<
      Pick<AiTokenUsageListItem, 'model' | 'apiKeyName' | 'platform' | 'usageSource'> & {
        startTime?: string
        endTime?: string
      } & Api.Common.CommonSearchParams
    >
  }

  /** 向量数据库管理 */
  namespace AiVectorDbManage {
    /** 向量数据库配置列表项 */
    interface AiVectorDbListItem {
      id: string
      dbName: string
      vectorDbType: string
      host: string
      port?: number
      databaseName?: string
      collectionName?: string
      embeddingDimension?: number
      status: number
      remark?: string
    }

    /** 向量数据库配置表单 */
    interface AiVectorDbFormData {
      id?: string
      dbName: string
      vectorDbType: string
      host: string
      port?: number
      username?: string
      password?: string
      databaseName?: string
      collectionName?: string
      embeddingDimension?: number
      remark?: string
    }

    type AiVectorDbPage = Api.Common.PaginatedResponse<AiVectorDbListItem>
    type AiVectorDbSearchPageParams = Partial<
      Pick<AiVectorDbListItem, 'dbName' | 'vectorDbType' | 'status'> & Api.Common.CommonSearchParams
    >
  }

  /**
   * AI 知识库管理
   */
  namespace AiKnowledgeManage {
    /** 知识库列表项 */
    interface AiKnowledgeListItem {
      id: string
      knowledgeName: string
      remark?: string
      embeddingModelId?: string
      embeddingModelName?: string
      vectorDbId?: string
      vectorDbName?: string
      status: number
      createTime?: string
    }

    /** 知识库表单 */
    interface AiKnowledgeFormData {
      id?: string
      knowledgeName?: string
      remark?: string
      embeddingModelId: string
      vectorDbId: string
    }

    /** 知识库选择项（含检索参数） */
    interface AiKnowledgeConfigItem {
      id: string
      knowledgeName?: string
      remark?: string
      createTime?: string
      similarity?: number
      topK?: number
    }

    type AiKnowledgePage = Api.Common.PaginatedResponse<AiKnowledgeListItem>
    type AiKnowledgeSearchPageParams = Partial<
      Pick<AiKnowledgeListItem, 'knowledgeName' | 'status'> & Api.Common.CommonSearchParams
    >
  }

  /** 知识库文档管理 */
  namespace AiKnowledgeDocManage {
    interface DocFileItem {
      fileName: string
      fileUrl: string
      size?: number
    }

    interface AiKnowledgeDocSeparateData {
      fileItems: DocFileItem[]
      mode: string
      params?: Record<string, unknown>
    }

    interface AiKnowledgeDocCreateData {
      knowledgeId: string
      docTitle: string
    }

    interface AiKnowledgeDocUploadData {
      knowledgeId: string
      separateParam: AiKnowledgeDocSeparateData
    }

    /** 重新拆分文档 */
    interface AiKnowledgeDocAgainSplitData {
      docId: string
      separateParam: AiKnowledgeDocSeparateData
    }

    interface SeparateDocumentItem {
      id?: string
      text?: string
      score?: number
      media?: Record<string, unknown>
      metadata?: Record<string, unknown>
    }

    interface AiKnowledgeDocListItem {
      id: string
      knowledgeId: string
      docTitle: string
      docSourceType?: string
      fileUrl?: string
      fileSuffix?: string
      fileSize?: number
      sliceMode?: string
      recallCount?: number
      status: number
      createTime?: string
    }

    interface AiKnowledgeDocDetail extends AiKnowledgeDocListItem {
      fileUrl?: string
    }

    type AiKnowledgeDocSearchParams = Partial<
      Pick<AiKnowledgeDocListItem, 'knowledgeId' | 'docTitle' | 'docSourceType' | 'status'>
    >
  }

  /** 知识库分片管理 */
  namespace AiKnowledgeChunkManage {
    interface AiKnowledgeChunkListItem {
      id: string
      knowledgeId: string
      docId: string
      docTitle?: string
      chunkNo: number
      chunkContent?: string
      chunkTokenCount?: number
      vectorId?: string
      embedStatus?: number
      recallCount?: number
      status: number
      createTime?: string
    }

    type AiKnowledgeChunkDetail = AiKnowledgeChunkListItem

    interface AiKnowledgeChunkFormData {
      id?: string
      docId: string
      chunkContent: string
    }

    type AiKnowledgeChunkSearchParams = Partial<
      Pick<AiKnowledgeChunkListItem, 'knowledgeId' | 'docId' | 'embedStatus' | 'status'>
    >

    /** 召回测试参数 */
    interface AiKnowledgeChunkSearchData {
      knowledgeParam: {
        knowledgeId: string
        similarity: number
        topK: number
      }
      query: string
    }

    /** 召回测试结果（Spring AI Document） */
    type AiKnowledgeChunkSearchResult = Api.AiKnowledgeDocManage.SeparateDocumentItem
  }

  /** AI 聊天 */
  namespace AiChat {
    /** 知识库检索参数 */
    interface AiKnowledgeParam {
      knowledgeId: string
      similarity?: number
      topK?: number
    }

    /** 对话调用配置 */
    interface AiChatOptions {
      temperature?: number
      maxTokens?: number
      maxMessages?: number
      tools?: string[]
      /** 关联 MCP 配置 id（bedrock_ai_mcp.id） */
      mcpIds?: string[]
      /** 关联 Skill id（bedrock_ai_skill.id） */
      skillIds?: string[]
      knowledgeParams?: AiKnowledgeParam[]
    }

    /** 聊天会话列表项（用户端） */
    interface AiChatRecordListItem {
      id: string
      modelId: string
      modelName?: string
      roleId?: string
      roleName?: string
      roleAvatar?: string
      title?: string
      /** 会话类型：CHAT / IMAGE */
      chatType?: string
      isTop: number
      updateTime?: string
    }

    /** 聊天会话详情（用户端） */
    interface AiChatRecordDetail {
      id: string
      modelId: string
      modelName?: string
      model?: string
      userId?: string
      roleId?: string
      roleName?: string
      roleAvatar?: string
      title?: string
      systemPrompt?: string
      isTop: number
      chatOptions?: AiChatOptions
    }

    /** 聊天会话编辑表单 */
    interface AiChatRecordEditForm {
      id: string
      title?: string
      systemPrompt?: string
      chatOptions?: AiChatOptions
    }

    /** 聊天发送入参（普通/流式接口专用，非消息明细表） */
    interface AiChatSendParam {
      /** 会话 id，为空则创建新会话 */
      id?: string
      modelId: string
      content: string
      /** 用户消息附件 */
      attachments?: Api.AiChat.UserMessageAttachment[]
    }

    /** 用户消息附件元数据 */
    interface UserMessageAttachment {
      fileName: string
      url: string
    }

    /** 聊天发送出参（普通/流式接口专用，非消息明细表） */
    interface AiChatSendVO {
      id: string
      modelId: string
      model?: string
      modelName?: string
      content: string
    }

    /** 历史消息明细（bedrock_ai_chat_message 表） */
    interface AiChatMessageListItem {
      id: string
      recordId: string
      role: string
      content: string
      reasoning?: string
      attachments?: Api.AiChat.UserMessageAttachment[]
      createTime?: string
    }

    /** 流式聊天调用选项（前端 fetch 专用） */
    interface AiChatStreamOptions {
      /** 收到流式片段回调 */
      onMessage: (data: AiChatSendVO) => void
      /** 流结束回调 */
      onDone?: () => void
      /** 错误回调 */
      onError?: (error: Error) => void
      /** 取消信号 */
      signal?: AbortSignal
    }

    /** 本地消息项 */
    interface ChatMessageItem {
      id: string
      role: 'user' | 'assistant'
      content: string
      avatar?: string
      sender?: string
      time?: string
      loading?: boolean
      /** 用户消息附件（本轮发送 / 历史回显） */
      attachments?: Api.AiChat.UserMessageAttachment[]
    }
  }

  /** 管理端聊天记录（全员会话） */
  namespace AiChatHistoryManage {
    interface AiChatRecordAdminListItem {
      id: string
      userId?: string
      nickname?: string
      modelId: string
      modelName?: string
      roleId?: string
      roleName?: string
      roleAvatar?: string
      title?: string
      /** 会话类型：CHAT / IMAGE / MINDMAP / ARTICLE */
      chatType?: string
      isTop: number
      totalTokens?: number
      createTime?: string
      updateTime?: string
    }

    interface AiChatRecordAdminDetail {
      id: string
      modelId: string
      modelName?: string
      model?: string
      userId?: string
      nickname?: string
      roleId?: string
      roleName?: string
      roleAvatar?: string
      title?: string
      chatType?: string
      systemPrompt?: string
      isTop: number
      chatOptions?: Api.AiChat.AiChatOptions
      totalPromptTokens?: number
      totalCompletionTokens?: number
      totalTokens?: number
      createTime?: string
      updateTime?: string
    }

    type AiChatRecordAdminPage = Api.Common.PaginatedResponse<AiChatRecordAdminListItem>
    type AiChatRecordAdminSearchPageParams = Partial<
      {
        title?: string
        userId?: string
        nickname?: string
        modelId?: string
        chatType?: string
        startTime?: string
        endTime?: string
      } & Api.Common.CommonSearchParams
    >
  }

  /** AI 绘画（图片生成） */
  namespace AiPainting {
    /** 图片生成入参 */
    interface AiImageParam {
      recordId?: string
      modelId: string
      content: string
      width?: number
      height?: number
      number?: number
      style?: string
      quality?: string
      extra?: Record<string, unknown>
    }

    /** 单张图片结果 */
    interface AiImageItem {
      success: boolean
      url?: string
      message?: string
    }

    /** 一轮生成（同一 record 下可有多轮） */
    interface AiImageRound {
      content?: string
      params?: Partial<AiImageParam>
      images: AiImageItem[]
    }

    /** 图片生成响应 */
    interface AiImageResult {
      recordId?: string
      images: AiImageItem[]
    }

    /** assistant 消息内容 JSON（回填用） */
    interface AiImageMessagePayload {
      images?: AiImageItem[]
      params?: Partial<AiImageParam>
    }
  }

  /** AI 思维导图 */
  namespace AiMindmap {
    /** 思维导图生成入参（形态对齐流式聊天） */
    interface AiMindmapParam {
      /** 分组/会话 id，为空则创建新分组 */
      id?: string
      modelId: string
      content: string
    }

    /**
     * 同组内的一版导图（一轮 user + assistant）。
     * 续写会追加新版本；预览可切换查看历史版本，不影响后续生成仍带完整会话历史。
     */
    interface AiMindmapVersion {
      /** 本轮用户提示词 */
      prompt?: string
      /** 本轮 assistant 返回的 Markdown 大纲 */
      markdown: string
    }
  }

  /** AI 文章写作 */
  namespace AiArticle {
    /** 文章写作入参（字典字段传 value） */
    interface AiArticleParam {
      /** 分组/会话 id，为空则创建新分组 */
      id?: string
      modelId: string
      title: string
      /** aiArticleWordRange */
      wordRange: string
      /** aiArticleGenre */
      genre: string
      /** aiArticleTone */
      tone: string
      /** aiArticleLang */
      language: string
      /** aiArticleFormat */
      format: string
      /** 关键词，逗号分隔 */
      keywords?: string
      /** 用户提示词 */
      extraRequirements: string
    }

    /**
     * 同组内一版文章（仅归档对比；生成不喂历史）。
     */
    interface AiArticleVersion {
      /** 本轮标题摘要 */
      prompt?: string
      /** 本轮 assistant 返回的 Markdown 正文 */
      markdown: string
    }

    /** 左侧表单模型 */
    interface AiArticleFormModel {
      title: string
      wordRange: string
      genre: string
      tone: string
      language: string
      format: string
      keywords: string
      extraRequirements: string
    }
  }

  /** AI Skill 管理 */
  namespace AiSkillManage {
    /** 文件树节点（提交 / detail / parse 共用；提交不含 fileSuffix） */
    interface AiSkillFileNode {
      nodeType: 'FILE' | 'DIRECTORY'
      name: string
      isText?: number
      content?: string
      fileUrl?: string
      fileSize?: number | null
      sort?: number
      children?: AiSkillFileNode[]
      /** detail 可能带回，提交忽略 */
      id?: string
      parentId?: string
      relativePath?: string
      skillId?: string
      /** 前端树 node-key，不提交 */
      _key?: string
    }

    /** 列表项 */
    interface AiSkillListItem {
      id: string
      label: string
      name: string
      description?: string
      status: number
      remark?: string
    }

    /** 提交 / 编辑表单 */
    interface AiSkillFormData {
      id?: string
      label?: string
      name?: string
      description?: string
      remark?: string
      files: AiSkillFileNode[]
    }

    /** 详情（含文件树） */
    interface AiSkillDetail extends AiSkillFormData {
      id: string
      status?: number
    }

    type AiSkillPage = Api.Common.PaginatedResponse<AiSkillListItem>
    type AiSkillSearchPageParams = Partial<
      Pick<AiSkillListItem, 'label' | 'name' | 'status'> & Api.Common.CommonSearchParams
    >
  }
}
