/**
 * 站点品牌与文案统一配置
 * 修改这里即可换成自己的公司名称、站点名称、提醒文案与 logo 路径
 */
export const siteConfig = {
  /** 公司 / 组织名称，显示在页头、页脚与浏览器标题 */
  brand: '示例公司',
  /** 站点名称，显示在页头、页脚、页面标题 */
  title: '软件下载中心',
  /** 浏览器标签页与搜索引擎描述 */
  description: '公司内部软件下载中心：常用办公软件快速下载、安装与设置教程',
  /** 首页、详情页顶部的不可关闭提醒文案；留空则不显示提醒条 */
  notice:
    '建议使用 Chrome / Edge 浏览器访问；可自定义安装位置的建议安装在 C 盘以外的磁盘并统一管理（如 D 盘software文件夹下）；安装遇到问题请联系 IT 支持。',
  /** 页脚品牌描述 */
  footerDescription: '常用办公软件统一入口：快速下载、自助安装、按步骤完成设置',
  /** 页脚版权后缀，完整显示为「© 年份 公司名 + 此后缀」 */
  footerCopyright: 'IT 支持维护',
  /** 页脚右侧说明 */
  footerNote: '仅限公司内网使用',
  /** 品牌素材路径，文件放在 public/ 目录下；替换文件或改这里的路径即可 */
  logo: {
    mark: 'brand/brand-mark.svg',
    wordmark: 'brand/brand-wordmark-white.svg',
    favicon: 'brand/favicon.svg',
  },
} as const
