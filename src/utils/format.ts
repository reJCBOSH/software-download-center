import type { DownloadItem, DownloadKind } from '../types'

const ARCHIVE_EXT = ['zip', '7z', 'rar', 'tar', 'gz', 'tgz']

/** 把 JSON 里的相对路径转成可访问的站点地址 */
export function assetUrl(p: string): string {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '/')
  return base + p.replace(/^\/+/, '')
}

export function fileExt(file: string): string {
  const clean = file.split('?')[0].split('#')[0]
  const idx = clean.lastIndexOf('.')
  return idx >= 0 ? clean.slice(idx + 1).toLowerCase() : ''
}

export function fileName(file: string): string {
  return file.split('/').pop() || file
}

/** 判断下载项性质：优先 kind，其次按扩展名推断 */
export function resolveKind(d: DownloadItem): DownloadKind {
  if (d.kind) return d.kind
  return ARCHIVE_EXT.includes(fileExt(d.file)) ? 'archive' : 'installer'
}

export function downloadButtonText(d: DownloadItem): string {
  const k = resolveKind(d)
  if (k === 'installer') return '下载安装包'
  if (k === 'portable') return '下载压缩包（绿色版）'
  return '下载压缩包'
}

export function downloadHint(d: DownloadItem): string {
  if (d.note) return d.note
  const k = resolveKind(d)
  if (k === 'portable') return '绿色免安装，下载后解压即可使用'
  if (k === 'archive') return '下载后请先解压，再按使用教程操作'
  return '下载完成后双击运行，按安装向导提示完成安装'
}

export function kindBadge(d: DownloadItem): string {
  const k = resolveKind(d)
  if (k === 'portable') return '绿色版'
  if (k === 'archive') return '压缩包'
  return '安装包'
}

/**
 * 展示下载项大小：JSON 中 sizeBytes 为字符串，直接按填写的文本展示（如 "128 MB"、"356 KB"）。
 * 兼容旧数据里的纯数字（按字节自动换算）。
 */
export function formatSize(size?: string | number): string {
  if (size === undefined || size === null) return ''
  if (typeof size === 'string') return size.trim()
  if (Number.isNaN(size)) return ''
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(size < 10240 ? 1 : 0)} KB`
  if (size < 1024 * 1024 * 1024) return `${(size / 1024 / 1024).toFixed(1)} MB`
  return `${(size / 1024 / 1024 / 1024).toFixed(2)} GB`
}