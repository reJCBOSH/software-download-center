#!/usr/bin/env node
/**
 * 组装可直接交给 Nginx 托管的静态站点目录：release/
 *   release/            ← dist 的全部内容（index.html、assets/、brand/…）
 *   release/data/       ← 数据目录下的 data/（software.json、faq.json）
 *   release/software/   ← 每个软件一个文件夹（<id>/），安装包、压缩包、教程 PDF/长图都在里面
 *
 * 用法：
 *   node scripts/assemble-release.mjs                # 数据取 site-data
 *   node scripts/assemble-release.mjs --data ./xx    # 指定数据目录
 *   node scripts/assemble-release.mjs --out ./yy     # 指定输出目录（默认 release）
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function arg(name) {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}

const distDir = path.join(rootDir, 'dist')
const outDir = path.resolve(rootDir, arg('out') ?? 'release')

const dataDir = arg('data') ? path.resolve(rootDir, arg('data')) : path.join(rootDir, 'site-data')

if (!fs.existsSync(path.join(distDir, 'index.html'))) {
  console.error('✗ 未找到 dist/index.html，请先执行 pnpm run build')
  process.exit(1)
}
if (!fs.existsSync(path.join(dataDir, 'data', 'software.json'))) {
  console.error(`✗ 数据目录不完整：${dataDir} 下缺少 data/software.json`)
  process.exit(1)
}
if (outDir === rootDir || outDir === distDir || outDir === dataDir) {
  console.error('✗ 输出目录不合法（不能是项目根目录、dist 或数据目录）')
  process.exit(1)
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir, { recursive: true })

// 1) 前端构建产物
for (const entry of fs.readdirSync(distDir)) {
  fs.cpSync(path.join(distDir, entry), path.join(outDir, entry), { recursive: true })
}

// 2) 运行数据（只复制约定的四个目录，避免把无关文件带进站点）
const DATA_FOLDERS = ['data', 'software']
let totalBytes = 0
let totalFiles = 0
for (const folder of DATA_FOLDERS) {
  const src = path.join(dataDir, folder)
  if (!fs.existsSync(src)) {
    console.warn(`! 数据目录缺少 ${folder}/，已跳过`)
    continue
  }
  fs.cpSync(src, path.join(outDir, folder), { recursive: true })
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else {
      totalFiles += 1
      totalBytes += fs.statSync(full).size
    }
  }
}
walk(outDir)

const mb = (totalBytes / 1024 / 1024).toFixed(2)
console.log(`✓ 已生成静态发布目录：${outDir}`)
console.log(`  前端产物来自 dist/，数据来自 ${path.relative(rootDir, dataDir) || '.'}`)
console.log(`  共 ${totalFiles} 个文件，约 ${mb} MB`)
console.log('  把该目录整个上传到服务器作为 Nginx 站点根目录，配合 deploy/nginx-standalone.conf 即可运行。')