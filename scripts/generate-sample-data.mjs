/**
 * 生成示例数据（仅初始化 / 重置演示站点时使用，日常维护不需要运行）
 * 用法：node scripts/generate-sample-data.mjs --force          重置默认数据目录 site-data（会清空其中内容！）
 *       node scripts/generate-sample-data.mjs --out ./demo-data  输出到指定目录（目录已存在时需再加 --force）
 * 产物（每款软件一个文件夹，安装包与教程放在一起；默认不生成图标，页面自动显示软件名首字）：
 *   site-data/data/software.json · faq.json
 *   site-data/software/<id>/<安装包或压缩包占位文件>
 *   site-data/software/<id>/install-guide.pdf · settings-guide.pdf（示例 PDF）
 *   scripts/.png-manifest.json（供 scripts/generate-sample-pngs.ps1 生成长图教程到同一软件文件夹）
 */
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const argv = process.argv.slice(2)
const outArg = argv.indexOf('--out')
const out = outArg >= 0 && argv[outArg + 1] ? path.resolve(process.cwd(), argv[outArg + 1]) : path.join(root, 'site-data')
if (out === root) throw new Error('输出目录不能是项目根目录')
if (fs.existsSync(out) && !argv.includes('--force')) {
  console.error(`✗ 目录 ${out} 已存在。该脚本会清空并重写整个数据目录（真实安装包也会被删），`)
  console.error('  确认要重置示例数据请加 --force：node scripts/generate-sample-data.mjs --force')
  process.exit(1)
}

fs.rmSync(out, { recursive: true, force: true })
for (const d of ['data', 'software']) fs.mkdirSync(path.join(out, d), { recursive: true })

/* ---------------- 图标 ---------------- */
function letterIcon(letter, from, to, fontSize = 44) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="96" height="96" rx="22" fill="url(#g)"/>
  <circle cx="80" cy="16" r="30" fill="#ffffff" opacity="0.12"/>
  <circle cx="12" cy="88" r="26" fill="#ffffff" opacity="0.08"/>
  <text x="48" y="50" text-anchor="middle" dominant-baseline="central" font-family="'Microsoft YaHei','PingFang SC','Segoe UI',sans-serif" font-size="${fontSize}" font-weight="700" fill="#ffffff">${letter}</text>
</svg>
`
}

const chromeIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
  <rect width="96" height="96" rx="22" fill="#ffffff"/>
  <circle cx="48" cy="48" r="34" fill="#4285F4"/>
  <path d="M48 14a34 34 0 0 1 29.4 17H48a17 17 0 0 0-15.6 10.2L18.8 28.6A34 34 0 0 1 48 14Z" fill="#EA4335"/>
  <path d="M77.4 31A34 34 0 0 1 59.2 76.6L70 57.8A17 17 0 0 0 70.9 43l6.5-12Z" fill="#FBBC05"/>
  <path d="M18.8 28.6l13.6 12.6A17 17 0 0 0 48 65a17 17 0 0 0 10.9-4l-13.7 23.8A34 34 0 0 1 18.8 28.6Z" fill="#34A853"/>
  <circle cx="48" cy="48" r="15" fill="#fff"/>
  <circle cx="48" cy="48" r="11.5" fill="#4285F4"/>
</svg>
`

/* 图标不再生成：未配置 icon 时页面会自动用软件名首字显示图标 */

/* ---------------- 占位安装包 / 压缩包 ---------------- */
function crc32(buf) {
  let c
  const table = []
  for (let n = 0; n < 256; n++) {
    c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

/** 生成一个标准 zip（单文件、stored 无压缩），确保示例压缩包能被正常解开 */
function makeZip(entryName, content) {
  const nameBuf = Buffer.from(entryName, 'utf8')
  const dataBuf = Buffer.from(content, 'utf8')
  const crc = crc32(dataBuf)

  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50, 0)
  local.writeUInt16LE(20, 4)
  local.writeUInt16LE(0x0800, 6) // UTF-8 文件名
  local.writeUInt16LE(0, 8) // stored
  local.writeUInt16LE(0, 10)
  local.writeUInt16LE(0x21, 12) // 1980-01-01
  local.writeUInt32LE(crc, 14)
  local.writeUInt32LE(dataBuf.length, 18)
  local.writeUInt32LE(dataBuf.length, 22)
  local.writeUInt16LE(nameBuf.length, 26)
  local.writeUInt16LE(0, 28)

  const central = Buffer.alloc(46)
  central.writeUInt32LE(0x02014b50, 0)
  central.writeUInt16LE(20, 4)
  central.writeUInt16LE(20, 6)
  central.writeUInt16LE(0x0800, 8)
  central.writeUInt16LE(0, 10)
  central.writeUInt16LE(0, 12)
  central.writeUInt16LE(0x21, 14)
  central.writeUInt32LE(crc, 16)
  central.writeUInt32LE(dataBuf.length, 20)
  central.writeUInt32LE(dataBuf.length, 24)
  central.writeUInt16LE(nameBuf.length, 28)
  central.writeUInt16LE(0, 30)
  central.writeUInt16LE(0, 32)
  central.writeUInt16LE(0, 34)
  central.writeUInt16LE(0, 36)
  central.writeUInt32LE(0, 38)
  central.writeUInt32LE(0, 42)

  const localPart = Buffer.concat([local, nameBuf, dataBuf])
  const centralPart = Buffer.concat([central, nameBuf])
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(1, 8)
  eocd.writeUInt16LE(1, 10)
  eocd.writeUInt32LE(centralPart.length, 12)
  eocd.writeUInt32LE(localPart.length, 16)

  return Buffer.concat([localPart, centralPart, eocd])
}

function writePackage(relFile, appName) {
  const abs = path.join(out, relFile)
  fs.mkdirSync(path.dirname(abs), { recursive: true })
  if (relFile.toLowerCase().endsWith('.zip')) {
    const readme =
      `【示例占位压缩包】${appName}\r\n` +
      `这是软件下载中心的占位文件，请替换为真实的绿色版或压缩包文件。\r\n` +
      `替换后请把 software.json 中对应的 sizeBytes 改为实际大小（字符串，如 "128 MB"）。\r\n`
    fs.writeFileSync(abs, makeZip('README-占位说明.txt', readme))
  } else {
    const txt =
      `【示例占位文件】${appName}\r\n` +
      `这是软件下载中心的占位安装包，不是真实可执行程序。\r\n` +
      `部署时请用真实安装包覆盖本文件，并把 software.json 中对应的 sizeBytes 改为实际大小（字符串，如 "128 MB"）。\r\n`
    fs.writeFileSync(abs, Buffer.from(txt, 'utf8'))
  }
  return fs.statSync(abs).size
}

/* ---------------- 示例 PDF ---------------- */
function escapePdfText(s) {
  return s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function makePdf(title, lines, footer) {
  // 单页 A4：标题 + 若干说明行 + 浅色占位提示框
  const ops = []
  ops.push('0.027 0.129 0.239 rg 0 762 595 80 re f')
  ops.push('0.855 0.824 0.584 rg 0 758 595 4 re f')
  ops.push('1 1 1 rg BT /F2 22 Tf 40 802 Td (' + escapePdfText(title) + ') Tj ET')
  ops.push('0.855 0.824 0.584 rg BT /F1 11 Tf 40 784 Td (SAMPLE TUTORIAL - replace with your real PDF) Tj ET')
  let y = 700
  ops.push('0.063 0.141 0.231 rg BT /F2 15 Tf 40 ' + y + ' Td (Steps) Tj ET')
  y -= 28
  for (const line of lines) {
    ops.push('0.298 0.365 0.439 rg BT /F1 12.5 Tf 40 ' + y + ' Td (' + escapePdfText(line) + ') Tj ET')
    y -= 24
  }
  // 占位提示框
  ops.push('0.961 0.953 0.925 rg 40 ' + (y - 86) + ' 515 78 re f')
  ops.push('0.753 0.663 0.380 RG 1 w 40 ' + (y - 86) + ' 515 78 re S')
  ops.push('0.063 0.141 0.231 rg BT /F2 13 Tf 54 ' + (y - 24) + ' Td (Replace this file with the real tutorial PDF.) Tj ET')
  ops.push('0.298 0.365 0.439 rg BT /F1 11.5 Tf 54 ' + (y - 44) + ' Td (Keep the same path, or update installTutorial / settingsTutorial in) Tj ET')
  ops.push('BT /F1 11.5 Tf 54 ' + (y - 60) + ' Td (data/software.json accordingly.) Tj ET')
  ops.push('0.647 0.522 0.255 rg BT /F1 10.5 Tf 40 40 Td (' + escapePdfText(footer) + ') Tj ET')

  const content = ops.join('\n')
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
  ]
  let pdf = '%PDF-1.4\n'
  const offsets = [0]
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'))
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xrefOffset = Buffer.byteLength(pdf, 'latin1')
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`
  for (let i = 1; i <= objs.length; i++) pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n'
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  return Buffer.from(pdf, 'latin1')
}

function writePdf(relFile, title, lines, footer) {
  const abs = path.join(out, relFile)
  fs.mkdirSync(path.dirname(abs), { recursive: true })
  fs.writeFileSync(abs, makePdf(title, lines, footer))
}

/* ---------------- 软件清单定义 ---------------- */
const categories = [
  { id: 'office', name: '办公协作', icon: '💼', description: '即时通讯、文档协同与日常办公套件' },
  { id: 'meeting', name: '通讯会议', icon: '🎥', description: '视频会议与远程沟通工具' },
  { id: 'browser', name: '浏览器', icon: '🌐', description: '网页浏览与在线业务系统访问' },
  { id: 'utility', name: '系统工具', icon: '🧰', description: '解压、输入法等装机必备小工具' },
  { id: 'remote', name: '远程协助', icon: '🖥️', description: '远程控制与远程技术支持' },
  { id: 'security', name: '安全防护', icon: '🛡️', description: '终端安全与病毒防护' },
]

const appDefs = [
  {
    id: 'dingtalk',
    name: '钉钉',
    category: 'office',
    summary: '企业即时通讯与协同办公平台，支持消息、审批、考勤、视频会议与云文档。',
    version: '7.6.20',
    updatedAt: '2026-12-01',
    order: 1,
    file: 'software/dingtalk/DingTalk_7.6.20_x64.exe',
    kind: 'installer',
    dlLabel: '钉钉 Windows 版（64 位）',
    dlNote: '下载完成后双击运行，按安装向导提示选择安装目录并完成安装',    install: { type: 'pdf', title: '钉钉安装教程（PDF）', steps: ['Run the installer as administrator', 'Choose install directory and click Install', 'Wait until finished, then sign in with company phone number', 'Contact IT to join the organization if needed'] },
    settings: { type: 'png', title: '钉钉首次设置长图教程', steps: [
      { t: '登录账号', d: '打开钉钉，使用公司登记的手机号获取验证码登录；首次登录需按提示完成实名验证。' },
      { t: '切换组织', d: '点击左上角头像，选择「切换组织」，确认当前组织为「浙江芮航海运集团」。' },
      { t: '开启消息提醒', d: '进入「设置 → 消息通知」，打开新消息通知和桌面顶部弹窗，避免漏掉重要通知。' },
      { t: '设置开机自启', d: '进入「设置 → 通用」，按需开启「开机自动启动钉钉」，方便及时接收审批与会议提醒。' },
      { t: '修改文件保存位置', d: '进入「设置 → 通用 → 文件保存位置」，建议改到 D 盘专门目录，避免 C 盘空间不足。' },
    ] },
    faqs: [
      { question: '登录后提示版本过低？', answer: '在钉钉内打开「设置 → 关于钉钉 → 检查更新」升级，或回到本页下载最新安装包覆盖安装（不会影响聊天记录）。' },
      { question: '如何切换回公司组织？', answer: '点击左上角头像 →「切换组织」，选择「浙江芮航海运集团」即可。' },
    ],
  },
  {
    id: 'wecom',
    name: '企业微信',
    category: 'office',
    summary: '公司对外客户联系与内部沟通工具，可与企业微信客户群、审批和会议互通。',
    version: '4.1.30',
    updatedAt: '2026-12-02',
    order: 2,
    file: 'software/wecom/WeCom_4.1.30_x64.exe',
    kind: 'installer',
    dlLabel: '企业微信 Windows 版（64 位）',
    dlNote: '下载完成后双击运行，点击「立即安装」即可，默认安装到 C 盘',    install: { type: 'pdf', title: '企业微信安装教程（PDF）', steps: ['Double click WeCom installer', 'Click Install and wait for completion', 'Sign in via phone number or company email', 'Verify that company name is shown at top-left'] },
    settings: { type: 'png', title: '企业微信首次设置长图教程', steps: [
      { t: '扫码或手机号登录', d: '打开企业微信，使用管理员登记的手机号登录，并按提示在手机端确认。' },
      { t: '确认所在企业', d: '登录后点击左上角头像，确认企业名称为「浙江芮航海运集团」，如显示个人企业请联系信息部。' },
      { t: '开启消息通知', d: '进入「设置 → 消息通知」，勾选「新消息通知」与「声音提醒」，客户消息建议开启强提醒。' },
      { t: '绑定微信（可选）', d: '进入「设置 → 账号与安全」，按需绑定个人微信，方便在外出时通过手机及时回复客户。' },
    ] },
    faqs: [
      { question: '登录后看不到内部通讯录？', answer: '请确认已通过管理员发送的邀请加入企业，并联系信息部核实账号是否已开通对应部门权限。' },
    ],
  },
  {
    id: 'wps',
    name: 'WPS Office',
    category: 'office',
    summary: '国产办公套件，兼容 Word / Excel / PPT，支持 PDF 查看与编辑。',
    version: '12.1.0.18276',
    updatedAt: '2026-12-03',
    order: 3,
    file: 'software/wps/WPS_Office_12.1.0.18276_x64.exe',
    kind: 'installer',
    dlLabel: 'WPS Office 个人版（64 位）',
    dlNote: '下载完成后双击运行，建议点击「自定义安装」把安装位置改到 D 盘',    install: { type: 'pdf', title: 'WPS Office 安装教程（PDF）', steps: ['Run WPS installer', 'Choose Custom install and set target folder to D drive', 'Uncheck bundled components you do not need', 'Click Install and wait for completion'] },
    settings: { type: 'png', title: 'WPS Office 首次设置长图教程', steps: [
      { t: '关闭推荐弹窗', d: '首次打开若出现会员或登录弹窗，点击右上角关闭按钮即可跳过。' },
      { t: '默认文件关联', d: '打开「设置 → 其他设置」，勾选需要默认用 WPS 打开的文档类型（文字、表格、演示）。' },
      { t: '修改自动保存位置', d: '进入「设置 → 文件与模板 → 文件保存位置」，把自动备份目录改到 D 盘，避免占用系统盘。' },
      { t: '关闭热点与广告推送', d: '进入「设置 → 其他设置 → 推送设置」，取消勾选热点推荐，减少弹窗打扰。' },
    ] },
    faqs: [
      { question: '打开文档后提示需要登录才能编辑？', answer: '基础编辑无需登录；若进入在线协作或漫游功能需登录，可使用手机号快速登录，或把文档另存到本地后继续编辑。' },
    ],
  },
  {
    id: 'tencent-docs',
    name: '腾讯文档',
    category: 'office',
    summary: '在线协作文档桌面版，支持多人同时编辑表格、文档与收集表。',
    version: '3.6.2',
    updatedAt: '2026-12-04',
    order: 4,
    file: 'software/tencent-docs/TencentDocs_3.6.2_x64.exe',
    kind: 'installer',
    dlLabel: '腾讯文档 Windows 版（64 位）',
    dlNote: '下载完成后双击运行，按提示完成安装并用微信扫码登录',    install: { type: 'png', title: '腾讯文档安装长图教程', steps: [
      { t: '运行安装程序', d: '双击下载好的 TencentDocs_3.6.2_x64.exe，弹出用户账户控制提示时点击「是」。' },
      { t: '选择安装位置', d: '在安装界面点击「自定义安装」，将目录改到 D:\\Program Files\\TencentDocs，再点击「立即安装」。' },
      { t: '等待安装完成', d: '等待进度条走完，勾选「运行腾讯文档」后点击「完成」。' },
      { t: '扫码登录', d: '打开后用微信或企业微信扫描二维码登录，即可看到「与我共享」的团队文档。' },
    ] },
    settings: { type: 'png', title: '腾讯文档同步设置长图教程', steps: [
      { t: '开启自动同步', d: '点击右上角头像 →「设置」，开启「桌面端自动同步最近文档」。' },
      { t: '设置下载与缓存目录', d: '在「设置 → 文件」中把本地缓存目录改到 D 盘，定期清理缓存释放空间。' },
      { t: '固定常用文档', d: '在文档列表中右键常用表格，选择「固定到首页」，下次打开即可快速进入。' },
    ] },
    faqs: [],
  },
  {
    id: 'tencent-meeting',
    name: '腾讯会议',
    category: 'meeting',
    summary: '视频会议工具，支持快速入会、屏幕共享与会议录制，适合远程沟通和线上培训。',
    version: '3.29.11',
    updatedAt: '2026-12-05',
    order: 5,
    file: 'software/tencent-meeting/TencentMeeting_3.29.11_x64.exe',
    kind: 'installer',
    dlLabel: '腾讯会议 Windows 版（64 位）',
    dlNote: '下载完成后双击运行，按提示完成安装；首次入会前建议先测试麦克风与摄像头',    install: { type: 'pdf', title: '腾讯会议安装教程（PDF）', steps: ['Double click the installer', 'Accept license and click Install Now', 'Wait for installation to finish', 'Run audio and camera test on first launch'] },
    settings: { type: 'png', title: '腾讯会议音视频设置长图教程', steps: [
      { t: '测试麦克风与扬声器', d: '打开腾讯会议 → 点击右上角「设置 → 音频」，选择正确的输入输出设备并点击「检测」。' },
      { t: '选择摄像头', d: '进入「设置 → 视频」，选择外接摄像头或笔记本自带摄像头，确认画面预览正常。' },
      { t: '开启虚拟背景', d: '进入「设置 → 虚拟背景」，选择一个公司统一的背景图或纯色背景，开会前即可生效。' },
      { t: '开启入会静音', d: '进入「设置 → 常规」，勾选「入会时静音」和「入会时关闭视频」，减少会议杂音。' },
    ] },
    faqs: [
      { question: '入会后对方听不到我的声音？', answer: '先检查左上角麦克风图标是否被静音，再到「设置 → 音频」确认选中了正确的麦克风设备，必要时拔插耳机后重新选择。' },
    ],
  },
  {
    id: 'chrome',
    name: 'Google Chrome',
    category: 'browser',
    summary: 'Google 官方浏览器，兼容公司各类在线业务系统，运行稳定、加载速度快。',
    version: '131.0.6778.205',
    updatedAt: '2026-12-06',
    order: 6,
    file: 'software/chrome/ChromeStandaloneSetup64_131.0.6778.205.exe',
    kind: 'installer',
    dlLabel: 'Google Chrome 离线安装包（64 位）',
    dlNote: '离线完整安装包，下载完成后双击自动完成安装，无需联网下载组件',    install: { type: 'pdf', title: 'Chrome 安装教程（PDF）', steps: ['Run ChromeStandaloneSetup64.exe', 'Wait a few seconds for silent installation', 'Chrome opens automatically and asks to set as default browser', 'Click Set as default if prompted'] },
    settings: { type: 'png', title: 'Chrome 首次设置长图教程', steps: [
      { t: '设置为默认浏览器', d: '首次打开 Chrome 会弹出默认浏览器提示，点击「设为默认」；后续也可在「设置 → 默认浏览器」中修改。' },
      { t: '设置主页为业务入口', d: '打开「设置 → 外观 → 显示主页按钮」，选择「输入自定义网址」，填写公司业务系统地址后保存。' },
      { t: '登录账号同步书签', d: '点击右上角头像登录 Google 账号（如无账号可跳过），勾选同步书签和密码，换电脑可自动恢复。' },
      { t: '允许下载文件', d: '打开「设置 → 隐私和安全 → 网站设置 → 更多内容设置 → 自动下载」，把公司内网地址加入允许列表。' },
    ] },
    faqs: [
      { question: '业务系统提示"不支持当前浏览器"？', answer: '请确认是通过 Chrome 打开，并检查地址栏左侧是否有兼容模式插件生效；如仍报错请截图联系信息部。' },
    ],
  },
  {
    id: '7zip',
    name: '7-Zip',
    category: 'utility',
    summary: '免费开源的高压缩率解压工具，支持 zip、7z、rar 等常见压缩格式。',
    version: '25.01',
    updatedAt: '2026-12-07',
    order: 7,
    file: 'software/7zip/7z2501-x64.zip',
    kind: 'portable',
    dlLabel: '7-Zip 绿色压缩版（64 位）',
    dlNote: '绿色免安装版：下载后解压到任意目录（建议 D:\\Tools\\7-Zip），双击 7zFM.exe 即可使用',    install: { type: 'png', title: '7-Zip 解压使用长图教程', steps: [
      { t: '下载压缩包', d: '在软件详情页点击「下载压缩包（绿色版）」，得到 7z2501-x64.zip 文件。' },
      { t: '解压到指定目录', d: '右键压缩包 → 选择「全部解压缩」，目标路径填写 D:\\Tools\\7-Zip，点击「提取」。' },
      { t: '运行主程序', d: '打开解压后的文件夹，双击 7zFM.exe 即可启动 7-Zip 文件管理器。' },
      { t: '发送快捷方式到桌面', d: '右键 7zFM.exe →「发送到 → 桌面快捷方式」，以后从桌面就能直接打开。' },
    ] },
    settings: { type: 'png', title: '7-Zip 常用设置长图教程', steps: [
      { t: '设置关联格式', d: '打开 7-Zip →「工具 → 选项 → 系统」，勾选需要默认用 7-Zip 打开的压缩格式（zip、7z、rar 等）。' },
      { t: '把常用目录加入收藏', d: '在 7-Zip 中进入常用文件夹，点击「收藏 → 添加到收藏」，下次可一键定位。' },
    ] },
    faqs: [
      { question: '绿色版和安装版有什么区别？', answer: '绿色压缩版免安装、解压即用，适合没有管理员权限的电脑；安装版会集成右键菜单，解压更方便，可联系信息部安装。' },
    ],
  },
  {
    id: 'sogou-pinyin',
    name: '搜狗输入法',
    category: 'utility',
    summary: '常用中文拼音输入法，词库丰富，支持人名、专业术语和快捷短语。',
    version: '15.1.0',
    updatedAt: '2026-12-08',
    order: 8,
    file: 'software/sogou-pinyin/SogouInput_15.1.0_x64.exe',
    kind: 'installer',
    dlLabel: '搜狗输入法 Windows 版（64 位）',
    dlNote: '下载完成后双击运行，安装时请取消勾选「设为默认浏览器主页」等捆绑选项',    install: { type: 'png', title: '搜狗输入法安装长图教程', steps: [
      { t: '运行安装程序', d: '双击 SogouInput_15.1.0_x64.exe，弹出提示时点击「是」。' },
      { t: '取消捆绑选项', d: '在安装界面仔细查看勾选项，取消「设置浏览器主页」「安装推荐软件」等非必要选项。' },
      { t: '自定义安装目录', d: '点击「自定义安装」，把安装目录改到 D:\\Program Files\\SogouInput，再点击「立即安装」。' },
      { t: '等待完成', d: '安装完成后点击「完成」，按 Ctrl + 空格 即可切换到搜狗输入法。' },
    ] },
    settings: { type: 'pdf', title: '搜狗输入法设置教程（PDF）', steps: ['Right click input method status bar and open Settings', 'Set Ctrl+Space as switch shortcut if needed', 'Disable news popups in Advanced settings', 'Add company terms to user dictionary'] },
    faqs: [],
  },
  {
    id: 'sunlogin',
    name: '向日葵远程控制',
    category: 'remote',
    summary: '远程控制与远程协助工具，信息部可通过它远程帮你排查电脑问题。',
    version: '15.2.0',
    updatedAt: '2026-12-09',
    order: 9,
    file: 'software/sunlogin/SunloginClient_15.2.0_x64.zip',
    kind: 'archive',
    dlLabel: '向日葵远程控制 Windows 版（压缩包）',
    dlNote: '下载后请先解压压缩包，双击 SunloginClient.exe 按提示完成安装',
    unzipPassword: 'sdc@2026',    install: { type: 'png', title: '向日葵解压安装长图教程', steps: [
      { t: '下载并解压', d: '点击「下载压缩包」，下载完成后右键压缩包 →「全部解压缩」；如提示输入密码，请填写页面上显示的解压密码。' },
      { t: '运行安装程序', d: '打开解压后的文件夹，双击 SunloginClient.exe，点击「立即安装」。' },
      { t: '等待安装完成', d: '安装完成后勾选「运行向日葵」，点击「完成」打开主界面。' },
      { t: '把识别码告诉 IT', d: '需要远程协助时，把主界面上的「本机识别码」和「验证码」发给信息部即可。' },
    ] },
    settings: { type: 'png', title: '向日葵安全设置长图教程', steps: [
      { t: '设置访问密码', d: '打开向日葵 → 右上角「设置 → 安全」，设置一个固定的访问密码并妥善保管。' },
      { t: '开启无人值守访问', d: '在「设置 → 安全」中开启「无人值守访问」，外出时也能远程连接办公室电脑。' },
      { t: '关闭开机自启（按需）', d: '如果只是偶尔接受 IT 协助，可在「设置 → 常规」中关闭开机自动启动，减少后台占用。' },
    ] },
    faqs: [
      { question: '对方远程连接时提示需要验证码？', answer: '保持向日葵主界面打开，把界面上显示的验证码告知对方即可；验证码每次刷新后会变化，请以当前显示的为准。' },
    ],
  },
  {
    id: 'huorong',
    name: '火绒安全软件',
    category: 'security',
    summary: '轻量安静的终端安全软件，提供病毒查杀、弹窗拦截与 U 盘防护。',
    version: '6.0.3.0',
    updatedAt: '2026-12-10',
    order: 10,
    file: 'software/huorong/sysdiag-all-x64-6.0.3.0.exe',
    kind: 'installer',
    dlLabel: '火绒安全软件（64 位完整安装包）',
    dlNote: '下载完成后双击运行，按提示完成安装后建议立即进行一次全盘查杀',    install: { type: 'pdf', title: '火绒安全软件安装教程（PDF）', steps: ['Uninstall other antivirus software first', 'Run sysdiag installer as administrator', 'Choose custom folder and click Install', 'Run a full scan after installation'] },
    settings: { type: 'png', title: '火绒安全软件设置长图教程', steps: [
      { t: '开启实时防护', d: '打开火绒 →「防护中心」，确认「病毒防护」「系统防护」「网络防护」均为开启状态。' },
      { t: '开启 U 盘防护', d: '进入「防护中心 → 病毒防护 → U 盘保护」，勾选接入 U 盘时自动扫描。' },
      { t: '设置定时查杀', d: '进入「病毒查杀 → 查杀设置」，开启每周定时快速查杀，建议安排在午休时间。' },
      { t: '开启弹窗拦截', d: '进入「安全工具 → 弹窗拦截」，启用拦截功能，减少办公软件广告弹窗打扰。' },
    ] },
    faqs: [
      { question: '安装火绒后电脑原有的杀毒软件需要卸载吗？', answer: '需要。建议只保留一款杀毒软件，安装前先在「设置 → 应用」中卸载其他杀毒软件或安全卫士，避免冲突导致卡顿。' },
    ],
  },
]

/* ---------------- 写出 PDF / PNG 清单 / JSON ---------------- */
const pngManifest = []
const apps = []

for (const d of appDefs) {
  const sizeBytes = writePackage(d.file, d.name)
  let installTutorial
  let settingsTutorial
  const slug = d.id

  // 安装教程
  const iFile = d.install.type === 'pdf' ? `software/${slug}/install-guide.pdf` : `software/${slug}/install-guide.png`
  if (d.install.type === 'pdf') {
    writePdf(iFile, `${d.name} ${d.version} - Windows Install Guide`, d.install.steps, `${d.id} / install tutorial / sample pdf`)
  } else {
    pngManifest.push({
      file: iFile,
      tag: '安装教程',
      title: `${d.name} 安装教程`,
      subtitle: `Windows 版 v${d.version} · 图文步骤`,
      steps: d.install.steps,
    })
  }
  installTutorial = {
    title: d.install.title,
    type: d.install.type === 'pdf' ? 'pdf' : 'image',
    src: iFile,
  }

  // 设置教程
  if (d.settings) {
    const sFile = d.settings.type === 'pdf' ? `software/${slug}/settings-guide.pdf` : `software/${slug}/settings-guide.png`
    if (d.settings.type === 'pdf') {
      writePdf(sFile, `${d.name} ${d.version} - Settings Guide`, d.settings.steps, `${d.id} / settings tutorial / sample pdf`)
    } else {
      pngManifest.push({
        file: sFile,
        tag: '设置教程',
        title: d.settings.title,
        subtitle: `Windows 版 v${d.version} · 首次使用建议按顺序完成`,
        steps: d.settings.steps,
      })
    }
    settingsTutorial = {
      title: d.settings.title,
      type: d.settings.type === 'pdf' ? 'pdf' : 'image',
      src: sFile,
    }
  }

  const download = {
    label: d.dlLabel,
    kind: d.kind,
    file: d.file,
    version: d.version,
    sizeBytes: `${sizeBytes} B`,
    updatedAt: d.updatedAt,
    note: d.dlNote,
    ...(d.unzipPassword ? { unzipPassword: d.unzipPassword } : {}),
  }

  apps.push({
    id: d.id,
    name: d.name,
    category: d.category,
    summary: d.summary,
    version: d.version,
    updatedAt: d.updatedAt,
    order: d.order,
    download,
    installTutorial,
    settingsTutorial,
    faqs: d.faqs,
  })
}

const software = {
  site: {
    brand: '浙江芮航海运集团',
    title: '软件下载中心',
    subtitle: '常用办公软件统一入口：快速下载、自助安装、按步骤完成设置',
    notice: '当前为示例数据：安装包、图标与教程均为占位文件，请按 README 替换为真实素材',
  },
  categories,
  apps,
}

const faq = {
  contacts: [
    {
      name: '信息部 · IT 服务台',
      role: '工作日 08:30–17:30',
      phone: '内线 8001（示例，请替换）',
      email: 'it-support@example.com（示例，请替换）',
      remark: '报障时请说明软件名称、电脑编号和报错截图',
    },
    {
      name: '系统管理员 · 张工',
      role: '软件安装与权限申请',
      phone: '内线 8002（示例，请替换）',
      email: 'admin@example.com（示例，请替换）',
      remark: '需要管理员权限安装的软件，可联系远程协助',
    },
  ],
  faqs: [
    {
      question: '下载后双击安装包没有反应怎么办？',
      answer: '先右键安装包选择「以管理员身份运行」；如果系统弹出「Windows 已保护你的电脑」提示，点击「更多信息」→「仍要运行」。仍无法安装请联系信息部。',
    },
    {
      question: '压缩包怎么打开？',
      answer: '右键压缩包选择「全部解压缩」，或用 7-Zip 解压。绿色版解压后直接运行文件夹里的主程序即可；带密码的压缩包，解压密码会显示在软件详情页的下载按钮下方。',
    },
    {
      question: '安装时提示需要管理员权限或无法写入？',
      answer: '请联系信息部获取管理员权限，或由信息部通过向日葵远程协助帮你完成安装。',
    },
    {
      question: '安装完成后桌面没有快捷方式？',
      answer: '点击「开始」菜单搜索软件名称，在搜索结果中右键该软件 →「更多 → 打开文件位置」，再右键程序图标选择「发送到 → 桌面快捷方式」。',
    },
    {
      question: '提示「已安装更高版本」无法安装？',
      answer: '先在「设置 → 应用 → 已安装的应用」中卸载旧版本，或直接使用现有版本。需要降级到指定版本请联系信息部。',
    },
    {
      question: '教程 PDF 打不开或预览区域空白？',
      answer: '点击教程右上角的「新窗口打开」或「下载 PDF」，用本机 PDF 阅读器查看；长图教程可直接点击图片放大。',
    },
    {
      question: '换了一台电脑，必装清单的勾选记录还在吗？',
      answer: '勾选进度只保存在当前浏览器中，换电脑或清理浏览器缓存后需要重新勾选，不影响软件下载和安装。',
    },
    {
      question: '想装的软件在首页找不到？',
      answer: '先尝试用名称或用途关键词搜索；确实没有收录的，请联系信息部，由信息部测试后上架到下载中心。',
    },
  ],
}

fs.writeFileSync(path.join(out, 'data', 'software.json'), JSON.stringify(software, null, 2) + '\n', 'utf8')
fs.writeFileSync(path.join(out, 'data', 'faq.json'), JSON.stringify(faq, null, 2) + '\n', 'utf8')
fs.writeFileSync(path.join(root, 'scripts', '.png-manifest.json'), JSON.stringify(pngManifest, null, 2) + '\n', 'utf8')

console.log(`已生成 ${apps.length} 个软件（每个软件一个文件夹，安装包与教程同目录）、${pngManifest.length} 张待渲染长图清单`)