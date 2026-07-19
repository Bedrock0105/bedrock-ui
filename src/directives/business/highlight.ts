/**
 * v-highlight 代码高亮指令
 *
 * 为 Markdown 代码块提供：语法高亮、行号、语言标签、折叠、复制、全屏。
 * 基于 highlight.js，DOM 结构由本指令注入，样式见 md.scss（.code-block-card）。
 *
 * @module directives/highlight
 */

import { App, Directive } from 'vue'
import hljs from 'highlight.js'

/** 语言标识 → 展示标签 */
const LANG_LABEL: Record<string, string> = {
  javascript: 'js',
  js: 'js',
  typescript: 'ts',
  ts: 'ts',
  java: 'java',
  python: 'py',
  py: 'py',
  bash: 'bash',
  sh: 'sh',
  shell: 'sh',
  json: 'json',
  sql: 'sql',
  html: 'html',
  css: 'css',
  vue: 'vue',
  go: 'go',
  rust: 'rs',
  cpp: 'cpp',
  'c++': 'cpp',
  c: 'c',
  plaintext: 'text',
  text: 'text'
}

const ICON_COPY =
  '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M7 6V3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3v3c0 .552-.45 1-1.007 1H4.007A1 1 0 0 1 3 21l.003-14c0-.552.45-1 1.006-1zM5.002 8L5 20h10V8zM9 6h8v10h2V4H9z"/></svg>'

const ICON_FULLSCREEN =
  '<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/></svg>'

const ICON_CHEVRON =
  '<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6z"/></svg>'

/** 从 code.className 解析语言并转为展示标签 */
function getLangLabel(block: HTMLElement): string {
  const match = block.className.match(/language-([\w-+#]+)/)
  const raw = (match?.[1] || 'text').toLowerCase()
  return LANG_LABEL[raw] || raw
}

/** 提取纯代码文本（过滤行号） */
function getCodeText(block: HTMLElement): string {
  return block.innerText.replace(/^\d+\s/gm, '')
}

/** 创建工具栏图标按钮 */
function createIconButton(className: string, svg: string, title: string): HTMLButtonElement {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.className = className
  btn.title = title
  btn.innerHTML = svg
  return btn
}

/** highlight.js 语法高亮 */
function highlightCode(block: HTMLElement) {
  hljs.highlightElement(block)
}

/** 为每行插入行号 */
function insertLineNumbers(block: HTMLElement) {
  const lines = block.innerHTML.split('\n')
  block.innerHTML = lines
    .map((line, index) => `<span class="line-number">${index + 1}</span> ${line}`)
    .join('\n')
}

/** 全屏查看代码块 */
function openFullscreen(block: HTMLElement) {
  if (document.querySelector('.code-block-fullscreen-overlay')) return

  const overlay = document.createElement('div')
  overlay.className = 'code-block-fullscreen-overlay'

  const panel = document.createElement('div')
  panel.className = 'code-block-fullscreen-panel markdown-body'

  const card = document.createElement('div')
  card.className = 'code-block-card'

  const header = document.createElement('div')
  header.className = 'code-block-header'

  const langTag = document.createElement('div')
  langTag.className = 'code-lang-tag'
  const langLabel = document.createElement('span')
  langLabel.className = 'code-lang-label'
  langLabel.textContent = getLangLabel(block)
  langTag.appendChild(langLabel)

  const actions = document.createElement('div')
  actions.className = 'code-block-actions'
  const copyBtn = createIconButton('code-block-btn code-copy-btn', ICON_COPY, '复制')
  copyBtn.onclick = (e) => {
    e.stopPropagation()
    navigator.clipboard.writeText(getCodeText(block)).then(() => ElMessage.success('复制成功'))
  }
  const closeBtn = createIconButton('code-block-btn code-fullscreen-close', '✕', '关闭')
  actions.append(copyBtn, closeBtn)

  header.append(langTag, actions)

  const pre = document.createElement('pre')
  pre.className = 'code-block-body'
  const code = document.createElement('code')
  code.className = block.className
  code.innerHTML = block.innerHTML
  pre.appendChild(code)

  card.append(header, pre)
  panel.appendChild(card)
  overlay.appendChild(panel)
  document.body.appendChild(overlay)
  document.body.style.overflow = 'hidden'

  const close = () => {
    overlay.remove()
    document.body.style.overflow = ''
    document.removeEventListener('keydown', onEsc)
  }
  const onEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close()
  }
  closeBtn.onclick = (e) => {
    e.stopPropagation()
    close()
  }
  overlay.onclick = (e) => {
    if (e.target === overlay) close()
  }
  document.addEventListener('keydown', onEsc)
}

/**
 * 将 pre>code 包裹为 .code-block-card，并注入顶栏（语言 / 折叠 / 复制 / 全屏）
 */
function wrapCodeBlockCard(block: HTMLElement) {
  const pre = block.parentElement
  if (!pre || pre.tagName !== 'PRE' || pre.closest('.code-block-card')) return

  const card = document.createElement('div')
  card.className = 'code-block-card'

  const header = document.createElement('div')
  header.className = 'code-block-header'

  const langTag = document.createElement('div')
  langTag.className = 'code-lang-tag'

  const langLabel = document.createElement('span')
  langLabel.className = 'code-lang-label'
  langLabel.textContent = getLangLabel(block)

  const collapseBtn = createIconButton(
    'code-block-btn code-collapse-btn',
    ICON_CHEVRON,
    '折叠/展开'
  )
  collapseBtn.onclick = (e) => {
    e.stopPropagation()
    card.classList.toggle('is-collapsed')
  }

  langTag.append(langLabel, collapseBtn)

  const actions = document.createElement('div')
  actions.className = 'code-block-actions'

  const copyBtn = createIconButton('code-block-btn code-copy-btn', ICON_COPY, '复制')
  copyBtn.onclick = (e) => {
    e.stopPropagation()
    navigator.clipboard.writeText(getCodeText(block)).then(() => ElMessage.success('复制成功'))
  }

  const fullscreenBtn = createIconButton(
    'code-block-btn code-fullscreen-btn',
    ICON_FULLSCREEN,
    '全屏'
  )
  fullscreenBtn.onclick = (e) => {
    e.stopPropagation()
    openFullscreen(block)
  }

  actions.append(copyBtn, fullscreenBtn)
  header.append(langTag, actions)

  pre.classList.add('code-block-body')
  pre.parentNode?.insertBefore(card, pre)
  card.append(header, pre)
}

/** 是否已处理过（避免流式更新重复包裹） */
function isBlockProcessed(block: HTMLElement): boolean {
  return block.hasAttribute('data-highlighted') || !!block.closest('.code-block-card')
}

function markBlockAsProcessed(block: HTMLElement) {
  block.setAttribute('data-highlighted', 'true')
}

/** 处理单个代码块 */
function processBlock(block: HTMLElement) {
  if (isBlockProcessed(block)) return

  try {
    highlightCode(block)
    insertLineNumbers(block)
    wrapCodeBlockCard(block)
    markBlockAsProcessed(block)
  } catch (error) {
    console.warn('处理代码块时出错:', error)
  }
}

/** 查找并批量处理容器内所有 pre code */
function processAllCodeBlocks(el: HTMLElement) {
  const blocks = Array.from(el.querySelectorAll<HTMLElement>('pre code')).filter(
    (block) => !isBlockProcessed(block)
  )
  if (blocks.length === 0) return

  if (blocks.length <= 10) {
    blocks.forEach((block) => processBlock(block))
    return
  }

  const batchSize = 10
  let currentIndex = 0
  const processBatch = () => {
    blocks.slice(currentIndex, currentIndex + batchSize).forEach((block) => processBlock(block))
    currentIndex += batchSize
    if (currentIndex < blocks.length) requestAnimationFrame(processBatch)
  }
  processBatch()
}

function retryProcessing(el: HTMLElement, maxRetries = 3, delay = 200) {
  let retryCount = 0
  const tryProcess = () => {
    processAllCodeBlocks(el)
    const remaining = Array.from(el.querySelectorAll<HTMLElement>('pre code')).filter(
      (block) => !isBlockProcessed(block)
    )
    if (remaining.length > 0 && retryCount < maxRetries) {
      retryCount++
      setTimeout(tryProcess, delay * retryCount)
    }
  }
  tryProcess()
}

const highlightDirective: Directive<HTMLElement> = {
  mounted(el: HTMLElement) {
    processAllCodeBlocks(el)
    setTimeout(() => retryProcessing(el), 100)

    const observer = new MutationObserver((mutations) => {
      const hasNewCodeBlocks = mutations.some(
        (m) =>
          m.type === 'childList' &&
          Array.from(m.addedNodes).some(
            (node) =>
              node.nodeType === Node.ELEMENT_NODE &&
              ((node as HTMLElement).tagName === 'PRE' ||
                (node as HTMLElement).querySelector?.('pre code'))
          )
      )
      if (hasNewCodeBlocks) setTimeout(() => processAllCodeBlocks(el), 50)
    })

    observer.observe(el, { childList: true, subtree: true })
    ;(el as HTMLElement & { _highlightObserver?: MutationObserver })._highlightObserver = observer
  },

  updated(el: HTMLElement) {
    setTimeout(() => processAllCodeBlocks(el), 50)
  },

  unmounted(el: HTMLElement) {
    const observer = (el as HTMLElement & { _highlightObserver?: MutationObserver })
      ._highlightObserver
    observer?.disconnect()
    document.querySelector('.code-block-fullscreen-overlay')?.remove()
    document.body.style.overflow = ''
  }
}

export function setupHighlightDirective(app: App) {
  app.directive('highlight', highlightDirective)
}
