export type DownloadKind = 'installer' | 'portable' | 'archive'
export type TutorialType = 'pdf' | 'image'

/** 下载项：安装包 / 绿色免安装压缩包 / 需解压的压缩包 */
export interface DownloadItem {
  /** 下载按钮上方的名称，如「钉钉 Windows 版（64 位）」 */
  label: string
  /** 包的性质；不填时按扩展名推断（zip/7z/rar → archive） */
  kind?: DownloadKind
  /** 相对站点根目录的文件路径，如 software/dingtalk/DingTalk_7.6.20_x64.exe */
  file: string
  version?: string
  /** 文件大小的显示文本（字符串），由维护人员自行填写并标注单位，如 "128 MB"、"356 KB"、"860 B" */
  sizeBytes?: string
  updatedAt?: string
  /** 下载提示；不填时按 kind 给出默认提示 */
  note?: string
  /** 压缩包解压密码（可选） */
  unzipPassword?: string
}

export interface TutorialItem {
  title: string
  type: TutorialType
  /** 相对站点根目录的路径，如 software/dingtalk/install-guide.pdf（与安装包放在同一软件文件夹） */
  src: string
}

export interface AppFaq {
  question: string
  answer: string
}

export interface SoftwareApp {
  id: string
  name: string
  category: string
  summary: string
  version?: string
  size?: string
  updatedAt?: string
  /** 可选：自定义图标路径（如 software/dingtalk/icon.png）；不填则用软件名首字显示图标 */
  icon?: string
  /** 排序权重，越小越靠前 */
  order?: number
  download: DownloadItem
  installTutorial?: TutorialItem
  settingsTutorial?: TutorialItem
  faqs?: AppFaq[]
}

export interface Category {
  id: string
  name: string
  icon?: string
  description?: string
}

export interface SiteInfo {
  brand: string
  title: string
  subtitle?: string
  notice?: string
}

export interface SoftwareData {
  site: SiteInfo
  categories: Category[]
  apps: SoftwareApp[]
}

export interface GlobalFaq {
  question: string
  answer: string
  /** 可选：关联到某个软件 */
  appId?: string
}

export interface Contact {
  name: string
  role?: string
  phone?: string
  email?: string
  remark?: string
}

export interface FaqData {
  contacts: Contact[]
  faqs: GlobalFaq[]
}