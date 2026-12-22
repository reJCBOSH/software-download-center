#!/usr/bin/env node
/**
 * 软件数据校验脚本
 * 用法：
 *   node scripts/validate-software.mjs                 校验 site-data 数据目录
 *   node scripts/validate-software.mjs --dir ./xxx
 *
 * 说明：download.sizeBytes 为字符串，由维护人员自行填写并标注单位（如 "128 MB"、"356 KB"），
 *       脚本只检查其类型与格式，不再与实际文件大小比对。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)

function getArg(name) {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : undefined
}
const dirArg = getArg('--dir')
const dir = dirArg ? path.resolve(process.cwd(), dirArg) : path.join(root, 'site-data')

const PACKAGE_EXT = ['exe', 'msi', 'zip', '7z', 'rar']
const ARCHIVE_EXT = ['zip', '7z', 'rar']
const IMAGE_EXT = ['png', 'jpg', 'jpeg', 'webp']
const KINDS = ['installer', 'portable', 'archive']
const ID_RE = /^[a-z0-9][a-z0-9-]*$/
const SIZE_RE = /^\d+(\.\d+)?\s*(B|KB|MB|GB|TB)$/i
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const errors = []
const warnings = []
const err = (msg) => errors.push(msg)
const warn = (msg) => warnings.push(msg)

const extOf = (p) => {
  const i = p.lastIndexOf('.')
  return i >= 0 ? p.slice(i + 1).toLowerCase() : ''
}
const isStr = (v) => typeof v === 'string' && v.trim().length > 0
const rel = (p) => path.relative(root, p).replace(/\\/g, '/')

if (!fs.existsSync(dir)) {
  console.error(`✗ 数据目录不存在：${dir}`)
  process.exit(1)
}
console.log(`校验数据目录：${rel(dir) || dir}`)

/* ---------------- 读取 software.json ---------------- */
const softwarePath = path.join(dir, 'data', 'software.json')
let software
if (!fs.existsSync(softwarePath)) {
  console.error(`✗ 找不到 ${rel(softwarePath)}`)
  process.exit(1)
}
try {
  software = JSON.parse(fs.readFileSync(softwarePath, 'utf8').replace(/^\uFEFF/, ''))
} catch (e) {
  console.error(`✗ data/software.json 不是合法的 JSON：${e.message}`)
  process.exit(1)
}

const referencedFiles = new Set()
const fileExists = (relPath, where) => {
  if (!isStr(relPath)) {
    err(`${where}：缺少文件路径`)
    return false
  }
  if (/^[a-z]+:\/\//i.test(relPath) || relPath.startsWith('/') || relPath.includes('..')) {
    err(`${where}：路径必须是相对数据根目录的路径，且不能包含 .. 或以 / 开头（当前：${relPath}）`)
    return false
  }
  referencedFiles.add(relPath.replace(/\\/g, '/'))
  const abs = path.join(dir, relPath)
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
    err(`${where}：文件不存在 → ${relPath}`)
    return false
  }
  return true
}

/* ---------------- site / categories ---------------- */
if (!software.site || typeof software.site !== 'object') {
  err('缺少 site 对象（brand / title）')
} else {
  if (!isStr(software.site.brand)) err('site.brand 不能为空')
  if (!isStr(software.site.title)) err('site.title 不能为空')
}

const categoryIds = new Set()
if (!Array.isArray(software.categories) || software.categories.length === 0) {
  err('categories 必须是非空数组')
} else {
  software.categories.forEach((c, i) => {
    const at = `categories[${i}]`
    if (!isStr(c.id)) return err(`${at}：缺少 id`)
    if (!ID_RE.test(c.id)) err(`${at}：id 只能用小写字母、数字和连字符（当前：${c.id}）`)
    if (categoryIds.has(c.id)) err(`${at}：分类 id 重复（${c.id}）`)
    categoryIds.add(c.id)
    if (!isStr(c.name)) err(`${at}：缺少 name`)
  })
}

/* ---------------- apps ---------------- */
if (!Array.isArray(software.apps) || software.apps.length === 0) {
  err('apps 必须是非空数组')
}

const appIds = new Set()
let downloadCount = 0
let tutorialCount = 0

;(software.apps || []).forEach((app, i) => {
  const at0 = `apps[${i}]`
  if (!isStr(app || {}) && typeof app !== 'object') return err(`${at0}：必须是对象`)
  const name = `${at0}${app?.id ? `(${app.id})` : ''}`

  if (!isStr(app.id)) err(`${name}：缺少 id`)
  else {
    if (!ID_RE.test(app.id)) err(`${name}：id 只能用小写字母、数字和连字符`)
    if (appIds.has(app.id)) err(`${name}：id 重复`)
    appIds.add(app.id)
  }
  // 约定：每款软件的安装包、压缩包、教程统一放在 software/<id>/ 这一个文件夹里
  const appIdPrefix = isStr(app.id) ? `software/${app.id}/` : ''
  const inAppFolder = (p, where) => {
    if (!appIdPrefix || !isStr(p)) return
    if (!p.replace(/\\/g, '/').startsWith(appIdPrefix)) {
      err(`${where}：文件必须放在该软件自己的文件夹 ${appIdPrefix} 下（当前：${p}）`)
    }
  }
  if (!isStr(app.name)) err(`${name}：缺少 name`)
  if (!isStr(app.category)) err(`${name}：缺少 category`)
  else if (!categoryIds.has(app.category)) err(`${name}：category「${app.category}」未在 categories 中定义`)
  if (!isStr(app.summary)) err(`${name}：缺少 summary`)
  if (app.order !== undefined && typeof app.order !== 'number') err(`${name}：order 应为数字`)
  if (app.updatedAt && !DATE_RE.test(app.updatedAt)) warn(`${name}：updatedAt 建议使用 YYYY-MM-DD 格式（当前：${app.updatedAt}）`)
  if (app.icon) {
    if (fileExists(app.icon, `${name} icon`) && appIdPrefix && !app.icon.replace(/\\/g, '/').startsWith(appIdPrefix)) {
      warn(`${name}：icon 建议放在该软件自己的文件夹里（${appIdPrefix}icon.png）；不想放图标可直接删除 icon 字段，页面会用软件名首字显示`)
    }
  }

  /* 下载项：安装程序 / 压缩包 / 绿色版（单个对象） */
  if (!app.download || typeof app.download !== 'object' || Array.isArray(app.download)) {
    err(`${name}：download 必须是单个下载项对象`)
  } else {
    const d = app.download
    const at = `${name} download`
    downloadCount++
    if (!isStr(d.label)) err(`${at}：缺少 label（下载项名称）`)
      if (!isStr(d.file)) {
        err(`${at}：缺少 file（安装包或压缩包的相对路径）`)
        return
      }
      const ext = extOf(d.file)
      if (!PACKAGE_EXT.includes(ext)) {
        err(`${at}：不支持的文件类型 .${ext || '(无扩展名)'}，只允许 ${PACKAGE_EXT.map((e) => '.' + e).join(' / ')}`)
      }
      if (d.kind !== undefined) {
        if (!KINDS.includes(d.kind)) err(`${at}：kind 只能是 ${KINDS.join(' / ')}`)
        else {
          if (d.kind === 'installer' && ARCHIVE_EXT.includes(ext)) {
            warn(`${at}：kind 为 installer，但文件是压缩包 .${ext}；若是需解压的安装包请改为 archive，绿色版请改为 portable`)
          }
          if (d.kind !== 'installer' && ['exe', 'msi'].includes(ext)) {
            warn(`${at}：kind 为 ${d.kind}，但文件是 .${ext}；若实际是安装程序请改为 installer 或删除 kind`)
          }
        }
      }
      if (d.updatedAt && !DATE_RE.test(d.updatedAt)) warn(`${at}：updatedAt 建议使用 YYYY-MM-DD 格式`)
      if (d.unzipPassword !== undefined && typeof d.unzipPassword !== 'string') err(`${at}：unzipPassword 应为字符串`)

      if (d.sizeBytes === undefined || d.sizeBytes === null || d.sizeBytes === '') {
        err(`${at}：缺少 sizeBytes（请填写带单位的字符串，如 "128 MB" 或 "356 KB"）`)
      } else if (typeof d.sizeBytes !== 'string') {
        err(`${at}：sizeBytes 应为字符串（当前为 ${typeof d.sizeBytes}；请改为如 "128 MB" 或 "356 KB"）`)
      } else if (!SIZE_RE.test(d.sizeBytes.trim())) {
        warn(`${at}：sizeBytes「${d.sizeBytes}」不是「数字 + 单位」的写法，建议改成如 "128 MB"、"356 KB"，否则页面上会原样显示`)
      }

      inAppFolder(d.file, at)
    fileExists(d.file, at)
  }

  /* 教程：PDF / 长图（单个对象） */
  for (const key of ['installTutorial', 'settingsTutorial']) {
    if (app[key] === undefined) continue
    const t = app[key]
    if (!t || typeof t !== 'object' || Array.isArray(t)) {
      err(`${name}：${key} 应为单个教程对象`)
      continue
    }
    const at = `${name} ${key}`
    tutorialCount++
    if (!isStr(t.title)) err(`${at}：缺少 title`)
    if (!['pdf', 'image'].includes(t.type)) {
      err(`${at}：type 只能是 pdf 或 image`)
      continue
    }
    if (!isStr(t.src)) {
      err(`${at}：缺少 src`)
      continue
    }
    const ext = extOf(t.src)
    if (t.type === 'pdf' && ext !== 'pdf') err(`${at}：type 为 pdf，但文件扩展名是 .${ext}`)
    if (t.type === 'image' && !IMAGE_EXT.includes(ext)) {
      err(`${at}：type 为 image，文件只支持 ${IMAGE_EXT.map((e) => '.' + e).join(' / ')}（当前 .${ext}）`)
    }
    inAppFolder(t.src, at)
    if (fileExists(t.src, at) && t.type === 'image' && fs.statSync(path.join(dir, t.src)).size > 15 * 1024 * 1024) {
      warn(`${at}：长图超过 15 MB，内网加载会较慢，建议压缩后再上传`)
    }
  }

  /* 软件级 FAQ */
  if (app.faqs !== undefined) {
    if (!Array.isArray(app.faqs)) err(`${name}：faqs 应为数组`)
    else
      app.faqs.forEach((f, j) => {
        if (!isStr(f.question) || !isStr(f.answer)) err(`${name} faqs[${j}]：question 和 answer 都不能为空`)
      })
  }
})

/* ---------------- software/ 下的孤立文件检查 ---------------- */
const softwareDir = path.join(dir, 'software')
if (fs.existsSync(softwareDir)) {
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (!referencedFiles.has(path.relative(dir, full).replace(/\\/g, '/'))) {
        warn(`software/ 下存在未被 software.json 引用的文件（拼写不一致或已废弃）：${path.relative(dir, full).replace(/\\/g, '/')}`)
      }
    }
  }
  walk(softwareDir)
}

/* ---------------- faq.json ---------------- */
const faqPath = path.join(dir, 'data', 'faq.json')
if (!fs.existsSync(faqPath)) {
  warn('未找到 data/faq.json，帮助中心将没有联系方式和常见问题')
} else {
  try {
    const faq = JSON.parse(fs.readFileSync(faqPath, 'utf8').replace(/^\uFEFF/, ''))
    if (faq.contacts !== undefined && !Array.isArray(faq.contacts)) err('faq.json：contacts 应为数组')
    ;(faq.contacts || []).forEach((c, i) => {
      if (!isStr(c.name)) err(`faq.json contacts[${i}]：缺少 name`)
    })
    if (faq.faqs !== undefined && !Array.isArray(faq.faqs)) err('faq.json：faqs 应为数组')
    ;(faq.faqs || []).forEach((f, i) => {
      if (!isStr(f.question) || !isStr(f.answer)) err(`faq.json faqs[${i}]：question 和 answer 都不能为空`)
      if (f.appId && !appIds.has(f.appId)) warn(`faq.json faqs[${i}]：appId「${f.appId}」在 software.json 中不存在`)
    })
  } catch (e) {
    err(`data/faq.json 不是合法的 JSON：${e.message}`)
  }
}

/* ---------------- 输出结果 ---------------- */
const appCount = (software.apps || []).length
const pkgCount = (software.apps || []).filter((a) => a.download && ARCHIVE_EXT.includes(extOf(a.download.file || ''))).length

console.log(`软件 ${appCount} 款 · 下载项 ${downloadCount} 个（其中压缩包类软件 ${pkgCount} 款）· 教程 ${tutorialCount} 份`)

if (warnings.length) {
  console.log(`\n⚠ 提醒（${warnings.length} 条，不影响使用）：`)
  warnings.forEach((w) => console.log('  · ' + w))
}
if (errors.length) {
  console.log(`\n✗ 校验未通过，共 ${errors.length} 个问题：`)
  errors.forEach((e) => console.log('  · ' + e))
  process.exit(1)
}
console.log('\n✓ 校验通过，数据与文件一致')