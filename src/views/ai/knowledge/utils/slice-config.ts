/**
 * 知识库文档分片配置工具
 * 负责 UI 分片模式与后端 separateParam 的映射转换
 */
/** 前端分片模式（含 PARAGRAPH 专用项） */
export type SliceModeUi =
  | 'FIXED_LENGTH'
  | 'SEMANTIC'
  | 'HIERARCHY'
  | 'DELIMITER'
  | 'RECURSIVE_CHAR'
  | 'PARAGRAPH'
  | 'WHOLE_DOC'

export interface SliceConfigForm {
  mode: SliceModeUi
  chunkSize?: number
  chunkOverlap?: number
  similarityThreshold?: number
  delimiter?: string
}

export const DEFAULT_DELIMITER = '\n\n'

export const DEFAULT_SLICE_CONFIG: SliceConfigForm = {
  mode: 'FIXED_LENGTH',
  chunkSize: 800,
  chunkOverlap: 200,
  similarityThreshold: 0.5,
  delimiter: ''
}

/** 各分片模式说明：适用文件类型与切分原理 */
export const SLICE_MODE_TIPS: Record<SliceModeUi, string> = {
  FIXED_LENGTH:
    '适合结构简单、篇幅均匀的纯文本、日志或 Markdown。按固定 Token 长度切分，可能在句子中间截断。',
  SEMANTIC:
    '适合长篇文章、报告、论文等语义连贯内容。根据相邻段落语义相似度找切分点，尽量保持语义完整。',
  HIERARCHY: '适合带标题层级的 Word、Markdown、HTML 文档。按标题结构分片，保留章节上下文关系。',
  DELIMITER:
    '适合有明确分隔标记的文本（如 ### 章节、FAQ 问答对、表格行）。按自定义分隔符切分，未填写时默认使用双换行符。',
  RECURSIVE_CHAR: '通用备选方案，按段落→句子→词语逐级递归切分，适合大多数非结构化文本。',
  PARAGRAPH: '适合以空行分段落的纯文本或笔记。仅按段落边界切分，不在段内截断。',
  WHOLE_DOC: '适合篇幅较短的 FAQ、条款或说明文档。整篇作为单个分片，不做切分。'
}

/** 补全默认分隔符等缺省值 */
export function normalizeSliceConfig(config: SliceConfigForm): SliceConfigForm {
  const normalized = { ...config }
  if (normalized.mode === 'DELIMITER' && !normalized.delimiter?.trim()) {
    normalized.delimiter = DEFAULT_DELIMITER
  }
  return normalized
}

/** 当前配置是否可发起分片预览 */
export function canPreviewSeparate(config: SliceConfigForm): boolean {
  return config.mode !== undefined
}

/** 将 UI 分片配置转为后端 separateParam */
export function buildSeparateParam(
  fileItems: Api.AiKnowledgeDocManage.DocFileItem[],
  config: SliceConfigForm
): Api.AiKnowledgeDocManage.AiKnowledgeDocSeparateData {
  const cfg = normalizeSliceConfig(config)
  const params: Record<string, unknown> = {}
  if (cfg.mode === 'PARAGRAPH') {
    return {
      fileItems,
      mode: 'RECURSIVE_CHAR',
      params: {
        chunkSize: cfg.chunkSize ?? 1000,
        chunkOverlap: cfg.chunkOverlap ?? 200,
        paragraphOnly: true
      }
    }
  }
  if (cfg.mode === 'WHOLE_DOC') {
    return { fileItems, mode: 'WHOLE_DOC', params: {} }
  }
  if (cfg.chunkSize != null) params.chunkSize = cfg.chunkSize
  if (cfg.chunkOverlap != null && cfg.mode !== 'FIXED_LENGTH') {
    params.chunkOverlap = cfg.chunkOverlap
  }
  if (cfg.mode === 'SEMANTIC' && cfg.similarityThreshold != null) {
    params.similarityThreshold = cfg.similarityThreshold
  }
  if (cfg.mode === 'DELIMITER') {
    params.delimiter = cfg.delimiter || DEFAULT_DELIMITER
  }
  return { fileItems, mode: cfg.mode, params }
}

/** 从 Spring Document 响应提取文本 */
export function getSeparateDocText(item: Api.AiKnowledgeDocManage.SeparateDocumentItem) {
  return item.text || ''
}

/** 格式化文件大小 */
export function formatFileSize(size?: number) {
  if (!size) return '-'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`
  return `${(size / 1024 / 1024).toFixed(2)} MB`
}
