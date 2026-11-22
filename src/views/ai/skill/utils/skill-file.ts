/** Skill 文件树工具：默认 SKILL.md、挂树、frontmatter、提交清洗 */

export type AiSkillFileNode = Api.AiSkillManage.AiSkillFileNode

export const SKILL_MD_NAME = 'SKILL.md'

export const DEFAULT_SKILL_MD_CONTENT = `---
name: 技能标识（英文或 kebab-case，供模型匹配）
description: "技能用途说明，描述何时应使用该技能"
---

# 技能说明

在此编写技能正文、使用场景与注意事项。
`

let keySeq = 0

/** 生成树节点唯一 key（不提交） */
export function nextNodeKey(prefix = 'n') {
  keySeq += 1
  return `${prefix}-${Date.now()}-${keySeq}`
}

/** 从文件名取小写扩展名（不含点） */
export function extFromName(name?: string) {
  if (!name) return ''
  const i = name.lastIndexOf('.')
  if (i <= 0 || i === name.length - 1) return ''
  return name.slice(i + 1).toLowerCase()
}

const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'svg', 'gif', 'webp'])

/** 是否按扩展名视为可预览图片 */
export function isImageFileName(name?: string) {
  return IMAGE_EXTS.has(extFromName(name))
}

/** 新建默认根树（仅 SKILL.md） */
export function createDefaultFileTree(): AiSkillFileNode[] {
  return [
    {
      _key: nextNodeKey('skill'),
      nodeType: 'FILE',
      name: SKILL_MD_NAME,
      isText: 1,
      content: DEFAULT_SKILL_MD_CONTENT,
      fileSize: new TextEncoder().encode(DEFAULT_SKILL_MD_CONTENT).length,
      sort: 0,
      children: []
    }
  ]
}

/** 为树补齐 _key（detail / parse 回显） */
export function ensureNodeKeys(nodes: AiSkillFileNode[] | undefined | null): AiSkillFileNode[] {
  if (!nodes?.length) return []
  return nodes.map((node, index) => ({
    ...node,
    _key: node._key || nextNodeKey('k'),
    sort: node.sort ?? index,
    children: ensureNodeKeys(node.children)
  }))
}

/** 简易 frontmatter：解析根级 SKILL.md 的 name / description */
export function parseSkillMdFrontMatter(content?: string | null): {
  name: string
  description: string
} {
  const empty = { name: '', description: '' }
  if (!content?.startsWith('---')) return empty
  const end = content.indexOf('\n---', 3)
  if (end < 0) return empty
  const block = content.slice(3, end).trim()
  let name = ''
  let description = ''
  for (const line of block.split('\n')) {
    const m = line.match(/^(\w+)\s*:\s*(.*)$/)
    if (!m) continue
    const key = m[1]
    let val = m[2].trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (key === 'name') name = val
    if (key === 'description') description = val
  }
  return { name, description }
}

/** 在根列表找 SKILL.md */
export function findRootSkillMd(files: AiSkillFileNode[]) {
  return files.find((n) => n.nodeType === 'FILE' && n.name.toLowerCase() === 'skill.md')
}

/**
 * 解析挂载父节点：选中目录则挂其下；选中文件或无选中则挂根。
 */
export function resolveMountParent(
  files: AiSkillFileNode[],
  selectedKey?: string | null
): { parent: AiSkillFileNode | null; list: AiSkillFileNode[] } {
  if (!selectedKey) {
    return { parent: null, list: files }
  }
  const found = findNodeByKey(files, selectedKey)
  if (!found) {
    return { parent: null, list: files }
  }
  if (found.node.nodeType === 'DIRECTORY') {
    if (!found.node.children) found.node.children = []
    return { parent: found.node, list: found.node.children }
  }
  return { parent: null, list: files }
}

/** 按 _key 查找节点及其父节点、兄弟列表（删改用） */
export function findNodeByKey(
  nodes: AiSkillFileNode[],
  key: string,
  parent: AiSkillFileNode | null = null
): { node: AiSkillFileNode; parent: AiSkillFileNode | null; siblings: AiSkillFileNode[] } | null {
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    if (node._key === key) {
      return { node, parent, siblings: nodes }
    }
    if (node.children?.length) {
      const nested = findNodeByKey(node.children, key, node)
      if (nested) return nested
    }
  }
  return null
}

/** 提交前清洗：去掉 _key 等前端字段，目录清空 size/url/content */
export function toSubmitFiles(nodes: AiSkillFileNode[]): AiSkillFileNode[] {
  return nodes.map((node, index) => {
    const isDir = node.nodeType === 'DIRECTORY'
    const children = node.children?.length ? toSubmitFiles(node.children) : []
    return {
      nodeType: node.nodeType,
      name: node.name,
      isText: isDir ? 0 : (node.isText ?? 1),
      content: isDir ? undefined : node.content,
      fileUrl: isDir ? undefined : node.fileUrl,
      fileSize: isDir ? null : (node.fileSize ?? null),
      sort: node.sort ?? index,
      children
    }
  })
}

/** 新建文本文件节点 */
export function createTextFileNode(name: string, content = ''): AiSkillFileNode {
  return {
    _key: nextNodeKey('f'),
    nodeType: 'FILE',
    name,
    isText: 1,
    content,
    fileSize: new TextEncoder().encode(content).length,
    sort: 0,
    children: []
  }
}

/** 新建目录节点 */
export function createDirNode(name: string): AiSkillFileNode {
  return {
    _key: nextNodeKey('d'),
    nodeType: 'DIRECTORY',
    name,
    isText: 0,
    fileSize: null,
    sort: 0,
    children: []
  }
}

/** 将 parse-file 结果转为带 _key 的节点 */
export function fromParseFileResult(item: AiSkillFileNode): AiSkillFileNode {
  return {
    ...item,
    _key: nextNodeKey('u'),
    nodeType: item.nodeType || 'FILE',
    children: item.children || []
  }
}
