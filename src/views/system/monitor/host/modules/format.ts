/** 监控看板格式化工具：空值统一为 `-` */

export function dash(v: unknown): string {
  if (v == null || v === '') return '-'
  return String(v)
}

/** 字节可读化 */
export function formatBytes(bytes?: number | null): string {
  if (bytes == null || Number.isNaN(bytes)) return '-'
  if (bytes < 0) return '-'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let value = bytes
  let i = -1
  do {
    value /= 1024
    i++
  } while (value >= 1024 && i < units.length - 1)
  return `${value.toFixed(1)} ${units[i]}`
}

/** 0~1 比例转百分比；&lt;0 视为无效 */
export function formatRatio(ratio?: number | null): string {
  if (ratio == null || ratio < 0 || Number.isNaN(ratio)) return '-'
  return `${(ratio * 100).toFixed(1)}%`
}

export function formatTime(ms?: number | null): string {
  if (ms == null || ms <= 0) return '-'
  return new Date(ms).toLocaleString()
}

/** 秒 → 可读时长 */
export function formatDurationSec(sec?: number | null): string {
  if (sec == null || sec < 0 || Number.isNaN(sec)) return '-'
  const d = Math.floor(sec / 86400)
  const h = Math.floor((sec % 86400) / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = Math.floor(sec % 60)
  const parts: string[] = []
  if (d > 0) parts.push(`${d}d`)
  if (h > 0) parts.push(`${h}h`)
  if (m > 0) parts.push(`${m}m`)
  if (parts.length === 0 || s > 0) parts.push(`${s}s`)
  return parts.join(' ')
}

/** 毫秒 → 可读时长 */
export function formatDurationMs(ms?: number | null): string {
  if (ms == null || ms < 0 || Number.isNaN(ms)) return '-'
  return formatDurationSec(ms / 1000)
}

/** 用于进度条 0~100；无效返回 0 */
export function ratioPercent(ratio?: number | null): number {
  if (ratio == null || ratio < 0 || Number.isNaN(ratio)) return 0
  return Math.min(100, Math.round(ratio * 1000) / 10)
}

export function usedPercent(used?: number | null, total?: number | null): number {
  if (used == null || total == null || total <= 0) return 0
  return Math.min(100, Math.round((used / total) * 1000) / 10)
}
