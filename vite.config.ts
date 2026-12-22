import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.resolve(rootDir, 'site-data')

/** 开发 / 预览时把 site-data 下的目录按生产环境同样的 URL 路径暴露出来 */
const DATA_PREFIXES = ['data', 'software']
const MIME: Record<string, string> = {
  '.json': 'application/json; charset=utf-8',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.exe': 'application/octet-stream',
  '.msi': 'application/octet-stream',
  '.zip': 'application/zip',
  '.7z': 'application/octet-stream',
  '.rar': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
}

function dataMiddleware(req: IncomingMessage, res: ServerResponse, next: () => void) {
  const rawUrl = (req.url || '').split('?')[0]
  let urlPath: string
  try {
    urlPath = decodeURIComponent(rawUrl)
  } catch {
    urlPath = rawUrl
  }
  const seg = urlPath.split('/')[1]
  if (!DATA_PREFIXES.includes(seg)) return next()

  const filePath = path.resolve(dataDir, '.' + urlPath)
  if (filePath !== dataDir && !filePath.startsWith(dataDir + path.sep)) {
    res.statusCode = 403
    res.end('Forbidden')
    return
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.statusCode = 404
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.end(`Not found: ${urlPath}`)
      return
    }
    res.statusCode = 200
    res.setHeader('Content-Type', MIME[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream')
    res.setHeader('Content-Length', stat.size)
    res.setHeader('Cache-Control', 'no-cache')
    if (req.method === 'HEAD') {
      res.end()
      return
    }
    fs.createReadStream(filePath).pipe(res)
  })
}

function dataPlugin(): Plugin {
  return {
    name: 'sdc-serve-data',
    configureServer(server) {
      server.middlewares.use(dataMiddleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use(dataMiddleware)
    },
  }
}

export default defineConfig({
  plugins: [vue(), dataPlugin()],
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 800,
  },
})