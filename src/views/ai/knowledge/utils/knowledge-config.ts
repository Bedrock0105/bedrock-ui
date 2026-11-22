/**
 * 知识库检索配置与 chatOptions 互转工具
 */

type KnowledgeConfigItem = Api.AiKnowledgeManage.AiKnowledgeConfigItem
type AiChatOptions = Api.AiChat.AiChatOptions
type AiKnowledgeParam = Api.AiChat.AiKnowledgeParam

/** 从 chatOptions.knowledgeParams 解析为 UI 配置项 */
export function parseKnowledgeConfig(
  chatOptions?: AiChatOptions | null,
  nameMap?: Map<string, Api.AiKnowledgeManage.AiKnowledgeListItem>
): KnowledgeConfigItem[] {
  const params = chatOptions?.knowledgeParams || []
  return params.map((param) => {
    const meta = nameMap?.get(param.knowledgeId)
    return {
      id: param.knowledgeId,
      knowledgeName: meta?.knowledgeName,
      remark: meta?.remark,
      createTime: meta?.createTime,
      similarity: param.similarity,
      topK: param.topK
    }
  })
}

/** 将 UI 配置项写入 chatOptions.knowledgeParams */
export function applyKnowledgeConfig(
  chatOptions: AiChatOptions | undefined | null,
  items: KnowledgeConfigItem[]
): AiChatOptions {
  const next: AiChatOptions = { ...(chatOptions || {}) }
  next.knowledgeParams = items.map((item) => ({
    knowledgeId: item.id,
    similarity: item.similarity,
    topK: item.topK
  }))
  return next
}

/** 校验已选知识库的相似度与 TopK 是否填写完整 */
export function validateKnowledgeConfig(items: KnowledgeConfigItem[]): string | null {
  if (items.length === 0) return null
  for (const item of items) {
    if (
      item.similarity === undefined ||
      item.similarity === null ||
      Number.isNaN(item.similarity)
    ) {
      return `请为知识库「${item.knowledgeName || item.id}」填写相似度`
    }
    if (item.topK === undefined || item.topK === null || Number.isNaN(item.topK)) {
      return `请为知识库「${item.knowledgeName || item.id}」填写 TopK`
    }
  }
  return null
}

/** 构建角色/会话提交用的 chatOptions（工具 + MCP + Skill + 知识库） */
export function buildChatOptions(input: {
  tools?: string[]
  mcpIds?: string[]
  skillIds?: string[]
  knowledgeItems?: KnowledgeConfigItem[]
  temperature?: number
  maxTokens?: number
  maxMessages?: number
  base?: AiChatOptions | null
}): AiChatOptions {
  let options: AiChatOptions = { ...(input.base || {}) }
  if (input.tools !== undefined) {
    options.tools = input.tools.filter(Boolean)
  }
  if (input.mcpIds !== undefined) {
    options.mcpIds = input.mcpIds.filter(Boolean)
  }
  if (input.skillIds !== undefined) {
    options.skillIds = input.skillIds.filter(Boolean)
  }
  if (input.temperature !== undefined) {
    options.temperature = input.temperature
  }
  if (input.maxTokens !== undefined) {
    options.maxTokens = input.maxTokens
  }
  if (input.maxMessages !== undefined) {
    options.maxMessages = input.maxMessages
  }
  if (input.knowledgeItems !== undefined) {
    options = applyKnowledgeConfig(options, input.knowledgeItems)
  }
  return options
}

export type { AiKnowledgeParam }
