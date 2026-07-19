import MarkdownIt from 'markdown-it'
import DOMPurify from 'dompurify'

/** Markdown 解析器（禁用原始 HTML，防止 XSS） */
const markdownIt = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true
})

/** 外链新窗口打开 */
const defaultLinkOpen =
  markdownIt.renderer.rules.link_open ||
  ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

markdownIt.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  tokens[idx].attrSet('target', '_blank')
  tokens[idx].attrSet('rel', 'noopener noreferrer')
  return defaultLinkOpen(tokens, idx, options, env, self)
}

/**
 * 将 Markdown 文本转为安全的 HTML
 * @param content 原始 Markdown 字符串
 */
export function renderMarkdown(content: string): string {
  if (!content) return ''
  const html = markdownIt.render(content)
  return DOMPurify.sanitize(html, { ADD_ATTR: ['target', 'rel'] })
}
