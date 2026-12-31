# 软件下载中心

面向企业内部员工的常用办公软件自助下载站：**快速下载、自助安装、按步骤完成设置**。仓库内容已做通用化处理，可直接作为企业内部软件下载门户的模板使用。

- 技术栈：Vue 3 + Vite + TypeScript + Vue Router，手写「帆与浪」视觉样式，无第三方 UI 库
- 品牌配置：公司名称、站点标题、提醒文案、页脚文案与 logo 路径统一在根目录 `site.config.ts` 中配置
- 品牌素材：`public/brand/` 下提供通用 SVG 占位标志（图形标、字标、favicon），可替换为公司自己的 logo
- 运行形态：纯静态站点，无后端、无数据库；Nginx（Docker 或原生）托管，数据与安装包通过目录挂载
- 访问方式：内网免登录，默认端口 **18088**（`http://服务器IP:18088`）
- 兼容内容：Windows 安装包（`.exe` / `.msi`）与压缩包（`.zip` / `.7z` / `.rar`，含绿色免安装版 / 需解压安装版）
- 教程形式：统一为 PDF 使用教程（页面内嵌预览 + 新窗口打开 + 下载 PDF）

---

## 一、功能一览

| 页面 | 路径 | 说明 |
|---|---|---|
| 软件首页 | `/` | 顶部栏（标题 + 搜索框）、使用提醒（不可关闭，位于搜索栏与分类栏之间）、带图标的分类标签（点击筛选、再点取消）、软件卡片网格（显示分类、版本、简介与「查看详情与教程」按钮，下载入口仅在详情页提供） |
| 软件详情 | `/app/:id` | 顶部应用卡片与下载区合并展示（软件名 + 简介 + 下载项 + 使用提醒）、下方为「使用教程」PDF 预览（栏目标题与操作按钮同一行，卡片只展示 PDF 内容）；页面滚动后右下角提供「返回顶部」按钮 |
| 帮助中心 | `/help` | IT 联系方式卡片、全局常见问题 |
| 404 | 任意未知路径 | 返回首页引导 |

搜索关键词与分类（`q` / `cat`）同步在地址栏查询参数里，从详情页返回首页不会丢失。

---

## 二、目录结构

```
SoftwareDownloadCenter/
├─ site.config.ts             品牌与站点统一配置（公司名、站点标题、提醒/页脚文案、logo 路径）
├─ src/                       前端源码（views / components / composables / router / styles / utils）
├─ public/brand/              通用 SVG 品牌占位素材（图形标、字标白色版、字标原色版、favicon）
├─ scripts/
│  ├─ validate-software.mjs   数据校验脚本（pnpm run check）
│  ├─ assemble-release.mjs    静态打包脚本（pnpm run pack），组装 release/ 发布目录
│  ├─ generate-sample-data.mjs 重新生成示例数据（仅初始化/重置演示数据时使用，会清空目录，需加 --force）
├─ site-data/                 唯一的数据目录：开发、打包、部署共用这一份（无需拷来拷去）
│  ├─ data/.gitkeep          数据目录占位；software.json / faq.json 由使用者自行创建，不提交仓库
│  └─ software/               软件安装包与教程目录（Git 中只保留 .gitkeep 占位）
│     └─ <软件id>/            每款软件一个文件夹，放它的安装包/压缩包 + 使用教程 PDF
│                             （不需要图标文件，页面自动显示软件名首字）
├─ .gitignore                 Git 忽略规则（依赖、构建产物、环境变量、安装包子文件夹）
├─ deploy/nginx-standalone.conf 原生 Nginx 独立部署配置（不依赖 Docker，监听 18088）
├─ nginx.conf                 容器内 Nginx 配置
├─ Dockerfile                 多阶段构建（node 构建 → nginx 运行）
├─ docker-compose.yml         端口与挂载目录读取 .env（仅 Docker 方式使用）
├─ .env.example               环境变量模板（PORT=18088，DATA_DIR=./site-data）
└─ pnpm-workspace.yaml        pnpm 配置（hoisted 链接模式 + 允许 esbuild 构建脚本）
```

运行时的数据访问路径固定为：`/data/*`、`/software/*`（站内所有安装包、压缩包、教程都在 `/software/<软件id>/` 下）。**所有内容都只维护在项目根目录的 `site-data/` 这一份目录里**：本地 `pnpm dev` / `pnpm preview` 直接读取它，`pnpm pack` 打包时把它复制进 `release/`，Docker 部署时通过 `DATA_DIR`（默认 `./site-data`）挂载它——开发阶段新增的软件、安装包、教程无需再往第二个目录搬。站点的运行只需要 Nginx，**不需要 Node.js、数据库或任何后端进程**。

`site-data/software/` 下的组织方式（以钉钉为例）：

```
site-data/software/dingtalk/
├─ DingTalk_7.6.20_x64.exe     ← 安装包（或 .zip/.7z/.rar 压缩包），文件名建议保留官方原名
└─ tutorial.pdf                 ← 使用教程（仅支持 PDF，文件名自定）
```

图标：**一般不需要准备图标文件**，不配置 `icon` 时页面会自动取软件名称的第一个字显示（如“钉钉”→ 钉）；如某款软件确实想用专属图标，把图片放进该软件文件夹并写 `"icon": "software/dingtalk/icon.png"` 即可（可选，支持 png/svg/jpg/webp）。

### Git 版本管理

远端仓库：<https://github.com/reJCBOSH/software-download-center.git>（默认分支 `master`）。

- **纳入版本管理**：`src/`、`public/`、`scripts/`、`deploy/`、根目录配置、`README.md`，以及 `site-data/data/.gitkeep`、`site-data/software/.gitkeep`。
- **已忽略，不提交推送**：`node_modules/`、`dist/`、`release/`、`.env`，`site-data/data/` 下的所有 JSON 数据文件，以及 `site-data/software/` 下的所有安装包与教程子文件夹。
- 拉取仓库后首次使用，请按「七、数据文件初始化（自行创建）」自行创建 `software.json` 与 `faq.json`，并把实际安装包和教程放入 `site-data/software/<软件id>/`。

```bash
git add -A
git commit -m "说明本次改动"
git push
```

---

## 三、本地开发

环境要求：Node.js 22+、pnpm 12+（本项目使用 `pnpm`）。

首次拉取仓库后，需要自行创建数据文件（仓库不提交任何实际 JSON 数据）：

1. 创建 `site-data/data/software.json`（软件清单与分类），最小示例见「七、数据文件初始化（自行创建）」。
2. 创建 `site-data/data/faq.json`（联系方式与全局 FAQ），最小示例同样见第七节。
3. 按需把安装包与教程放入 `site-data/software/<软件id>/`，并在 `software.json` 中填写对应的软件名称与路径。
4. 按需修改根目录 `site.config.ts`，换成自己的公司名称、站点标题、提醒文案、页脚文案与 logo 路径（详见第 6.5 节）。

```bash
pnpm install          # 安装依赖
pnpm dev              # 开发服务器 http://localhost:5173 （直接读取 site-data/，改完即刷新可见）
pnpm check            # 校验 site-data 数据与文件是否一致（检查不通过会列出缺失/多余文件）
pnpm build            # 类型检查 + 生产构建，产物在 dist/
pnpm preview          # 本地预览 dist（同样读取 site-data/）
pnpm run pack         # 构建并组装 release/ 发布目录（dist + site-data），用于原生 Nginx 部署
```

> 说明：`pnpm-workspace.yaml` 中设置了 `nodeLinker: hoisted`，因为部分 Windows 磁盘/环境无法创建 pnpm 默认的符号链接；`allowBuilds.esbuild: true` 用于放行 esbuild 安装脚本。

---

## 四、部署（原生 Nginx 或 Docker，二选一）

站点是纯静态文件，服务器上只需要 Nginx。推荐直接使用「原生 Nginx + 打包文件」，不想在服务器装 Node 也行（在开发机打包后上传即可）；已有 Docker 环境的服务器 / NAS 可按方式 B 启动。

### 方式 A：原生 Nginx + 打包文件（推荐）

#### 1. 打包

在开发机（已安装 Node.js 22+、pnpm）执行：

```bash
pnpm run pack
```

该命令会先 `pnpm run build`，再把 `dist/` 与 `site-data/` 里的 `data/`、`software/` 合并输出到 `release/`：

```
release/
├─ index.html, assets/, brand/ …   ← 前端构建产物
├─ data/                           ← software.json、faq.json
└─ software/<软件id>/              ← 每款一个文件夹：安装包/压缩包 + 使用教程 PDF
```

`release/` 就是完整的站点根目录，**整个目录上传到服务器即可**，服务器不需要安装 Node.js。

#### 2. 上传到服务器

以 Linux 为例，把 `release/` 上传到 `/opt/software-download-center/release`（也可以放在 Nginx 默认的 `html` 目录，或 Windows 上的 `D:\sdc\release`），并确保 Nginx 进程有读取权限（如 `chown -R nginx:nginx /opt/software-download-center/release` 或 `chmod -R a+rX`）。

#### 3. 配置 Nginx

配置文件在 `deploy/nginx-standalone.conf`，已按站点需求写好：SPA 路由回退、`/assets/` 长缓存、JSON 与 `/software/` 下素材不缓存、安装包强制按二进制下载、gzip 压缩，监听 **18088** 端口。

- **Linux**：复制为 `/etc/nginx/conf.d/software-download-center.conf`，把其中的 `root` 改成实际的 `release` 目录路径；
- **Windows 版 Nginx**：打开 `nginx安装目录/conf/nginx.conf`，把 `deploy/nginx-standalone.conf` 里的整个 `server { ... }` 块粘贴进 `http { ... }` 内（替换自带的默认 server 块），同样改好 `root`（如 `root D:/sdc/release;`，用正斜杠）；
- 服务器上已有其他站点：保留为独立 `server` 块按端口 18088 并存即可，或在主配置 `http { }` 中 `include` 该文件（需用 `nginx -T` 能看到的路径）。

检查并生效：

```bash
nginx -t && systemctl reload nginx      # Windows：nginx.exe -t 后执行 nginx.exe -s reload
```

访问：`http://服务器IP:18088`

#### 4. 更新站点代码（前端改版后）

在开发机重新 `pnpm run pack`，上传新的 `release/` 覆盖旧目录（或只覆盖 `index.html`、`assets/`、`brand/`），无需重启 Nginx，刷新页面即生效。

#### 5. 更新软件、安装包、教程、JSON

直接改服务器 `release/` 下的 `data/` 与 `software/<软件id>/`，配置里这些路径均为 `no-cache`，刷新页面立即生效，无需重新打包或重启 Nginx。改完可在开发机对同一份数据执行 `pnpm run check` 校验字段与文件是否齐全，再同步过去。

#### 6. 改端口

编辑配置里的 `listen 18088;`（IPv6 那行 `listen [::]:18088;` 一并改），`nginx -t` 后重载。

---

### 方式 B：Docker Compose 部署（内网服务器 / NAS）

#### 1. 准备环境变量

数据目录直接沿用项目里的 `site-data/`（与开发阶段是同一份，不需要复制）：

```bash
cp .env.example .env                 # 按需修改 PORT / DATA_DIR
```

#### 2. 构建并启动

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f --tail 50
```

启动后访问：`http://服务器IP:18088`

#### 3. .env 配置

| 变量 | 默认值 | 说明 |
|---|---|---|
| `PORT` | `18088` | 宿主机访问端口；改端口只需改这里再 `docker compose up -d` |
| `DATA_DIR` | `./site-data` | 宿主机数据目录（含 `data/` 与 `software/` 两个子目录）。NAS 上可填绝对路径或共享文件夹路径 |

> NAS 提示：在绿联 / 群晖等 NAS 的 Docker Compose 界面中粘贴 `docker-compose.yml` 内容，把 `DATA_DIR` 改成 NAS 上实际文件夹路径（例如 `/volume1/docker/software-download-center`），该文件夹下建好 `data`、`software` 两个子目录并放入内容（`software/<软件id>/` 下放安装包和教程）；如果容器启动后访问 403/404，检查文件夹及文件的读取权限（需允许容器内 nginx 用户读取）。

#### 4. 更新站点代码

```bash
git pull                  # 或覆盖源码
docker compose up -d --build
```

**只更新软件、安装包、教程、JSON 时不需要重建镜像**，直接改 `${DATA_DIR}` 下的文件即可（JSON 与素材均为 `no-cache`，刷新页面立即生效）。

#### 5. 改端口

编辑 `.env` 的 `PORT=其他端口`，执行 `docker compose up -d`。

---

## 五、日常维护手册

### 5.1 更新或新增一款软件

1. 在 `site-data/software/` 下建一个以软件 `id` 命名的文件夹（如 `site-data/software/dingtalk/`），后面所有文件都放进去。
2. 把安装包/压缩包放进该文件夹，文件名建议带版本号，例如 `DingTalk_7.7.0_x64.exe`。
3. 把使用教程 PDF 也放进同一个文件夹，例如 `tutorial.pdf`（教程文件不会出现在下载按钮里，文件名只需自己能分清即可，避免与安装包重名）。
4. 图标一般不需要：不填 `icon` 时页面自动用软件名首字显示；确实想要专属图标就放一张 `icon.png` 到同一文件夹，并写 `"icon": "software/dingtalk/icon.png"`。
5. 编辑 `site-data/data/software.json` 对应条目：`download.file` 和教程 `src` 都写成 `software/<软件id>/<文件名>`；`download.sizeBytes` 写成带单位的字符串，如 `"128 MB"`、`"356 KB"`（页面上原样显示，想显示成什么就写什么）；新增软件可直接复制一份现有条目再改。
6. 校验字段与文件是否齐全（在项目目录执行）：

```bash
pnpm run check        # 校验字段、路径、文件是否存在以及 sizeBytes 是否为合法字符串
```

7. 刷新浏览器页面查看效果，无需重启容器或 Nginx。

> 安装包与教程文件位于 `site-data/software/<软件id>/`，默认被 Git 忽略，不会随仓库推送；多人协作或更换电脑时请单独同步这些文件。
>
> 把旧的安装包文件从目录中删掉，避免占用空间；`pnpm run check` 会把 `software/` 下未被 JSON 引用的文件列出来提醒。JSON 里引用不到的旧文件不影响运行。

### 5.2 software.json 字段说明

顶层：

| 字段 | 说明 |
|---|---|
| `categories[]` | `{ id, name, icon, description }`，`icon` 用 emoji 即可，显示在首页分类标签前 |
| `apps[]` | 软件条目数组 |

> 站点品牌、标题、提醒文案、页脚文案与 logo 等不放在 `software.json` 中，统一在根目录 `site.config.ts` 配置。

软件条目 `apps[]`：

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | 是 | 唯一标识，只能小写字母、数字、连字符；详情页地址为 `/app/<id>` |
| `name` | 是 | 软件名称 |
| `category` | 是 | 必须是 `categories` 中已有的 `id` |
| `summary` | 是 | 一句话简介，显示在卡片和详情页 |
| `icon` | 否 | 一般不用填，页面自动用软件名首字显示图标；如需专属图标填同一软件文件夹内的路径，如 `software/dingtalk/icon.png` |
| `order` | 否 | 排序权重，越小越靠前 |
| `download` | 是 | 单个下载项对象 |
| `tutorial` | 否 | 单个使用教程对象，仅支持 PDF：`{ src }` |

下载项 `download`：

| 字段 | 必填 | 说明 |
|---|---|---|
| `label` | 是 | 下载项名称，如「钉钉 Windows 版（64 位）」 |
| `file` | 是 | 与软件同文件夹的相对路径，如 `software/dingtalk/DingTalk_7.6.20_x64.exe` |
| `kind` | 否 | `installer` 安装程序（默认） / `portable` 绿色免安装版 / `archive` 需解压安装的压缩包；不填时 `.zip/.7z/.rar` 自动按 `archive` 处理 |
| `version` | 否 | 该安装包版本 |
| `sizeBytes` | 是 | 文件大小的显示文本，**字符串**，自行标注单位，如 `"128 MB"`、`"356 KB"`、`"1.2 GB"`；页面原样展示（写成纯数字会报错） |
| `note` | 否 | 下载按钮下方的提示文字；不填时按 `kind` 给默认提示 |

三种 `kind` 的页面表现：

| kind | 按钮文案 | 默认提示 |
|---|---|---|
| `installer` | 下载安装包 | 下载完成后双击运行，按安装向导提示完成安装 |
| `portable` | 下载压缩包（绿色版） | 绿色免安装，下载后解压即可使用 |
| `archive` | 下载压缩包 | 下载后请先解压，再按使用教程操作 |

教程项 `tutorial`：

| 字段 | 说明 |
|---|---|
| `src` | 与软件安装包同文件夹的相对路径，仅支持 PDF，如 `software/dingtalk/tutorial.pdf` |

`data/faq.json`：

- `contacts[]`：`{ name, role, phone, email, remark }`，帮助页联系方式卡片
- `faqs[]`：`{ question, answer, appId? }`，全局常见问题；填了 `appId` 会在问题后标注对应软件名

### 5.3 校验脚本会检查什么

- `software.json` / `faq.json` 是否为合法 JSON，必填字段是否齐全
- 软件 `id`、分类 `id` 是否重复，`category` 是否已定义
- 下载项扩展名是否在白名单内（`exe / msi / zip / 7z / rar`），`kind` 与扩展名是否矛盾（提醒）
- 下载项 `file`、教程 `src` 是否都放在该软件自己的 `software/<软件id>/` 文件夹下（放错位置会报错）
- 引用的安装包、教程文件（以及可选的 `icon`）是否真实存在
- `sizeBytes` 是否为字符串且带有单位（缺失或写成数字会报错；不是「数字 + 单位」写法会提醒，但页面仍原样显示）
- 使用教程 `src` 是否存在、扩展名是否为 `.pdf`、是否位于该软件文件夹
- `software/` 下是否有未被 `software.json` 引用的多余文件（提醒）
- 有错误时退出码为 1；只有提醒时仍视为通过

---

## 六、常见问题

- **首页提示「软件列表加载失败」**：确认已按第七节自行创建 `site-data/data/software.json` 且为合法 JSON（`${DATA_DIR}/data/software.json`），`docker compose logs` 查看 Nginx 是否有权限报错。
- **改了 JSON 刷新没变化**：确认改的是项目里的 `site-data/data/software.json`（Docker 方式还要确认 `.env` 的 `DATA_DIR` 指向该目录），并确认挂载路径正确：`docker compose exec software-download-center ls /usr/share/nginx/html/data`。
- **下载按钮点击后页面直接打开文件而不是下载**：多为 Nginx 未加载本项目的 `nginx.conf`；确认 Dockerfile 构建时已把 `nginx.conf` 拷到 `/etc/nginx/conf.d/default.conf`。
- **PDF 预览区域空白**：部分精简系统缺少内置 PDF 插件，使用教程右上角「新窗口打开」或「下载 PDF」即可。

---

## 六点五、品牌与站点配置（site.config.ts）

公司名称、站点标题、提醒文案、页脚文案与 logo 路径全部集中在根目录 `site.config.ts`，改这一处即可把项目变成自己的下载中心：

```ts
export const siteConfig = {
  brand: '示例公司',                 // 公司 / 组织名称：页头、页脚、浏览器标题、logo alt
  title: '软件下载中心',             // 站点名称：页头、页脚、浏览器标题
  description: '公司内部软件下载中心：常用办公软件快速下载、安装与设置教程', // meta description
  notice: '建议使用 Chrome / Edge 浏览器访问……', // 使用提醒文案；留空则不显示提醒条
  footerDescription: '常用办公软件统一入口：快速下载、自助安装、按步骤完成设置',
  footerCopyright: 'IT 支持维护',    // 页脚版权后缀
  footerNote: '仅限公司内网使用',    // 页脚右侧说明
  logo: {
    mark: 'brand/brand-mark.svg',                 // 页头图形标
    wordmark: 'brand/brand-wordmark-white.svg',  // 页头 / 页脚白色字标
    favicon: 'brand/favicon.svg',                // 浏览器标签页图标
  },
}
```

修改方法：

1. 改 `brand`、`title`、`description`、`notice` 与页脚文案；`notice` 写成空字符串 `''` 时首页与详情页都不显示提醒条。
2. 替换 logo：把同名文件放进 `public/brand/` 覆盖即可（推荐 SVG）；如果换文件名或格式（如 `.png`），同步修改 `logo.mark` / `logo.wordmark` / `logo.favicon` 的相对路径，路径相对于 `public/`，开头不要加 `/`。
3. `pnpm dev` 会自动热更新；部署前重新执行 `pnpm run build`（原生 Nginx 部署用 `pnpm run pack`），把新的 `index.html`、`assets/`、`brand/` 覆盖到服务器。
4. 若想调整主题配色，改 `src/styles/main.css` 的 `:root` 变量即可（与品牌文案配置分开维护）。

视觉规范补充：

- 视觉规范：《帆与浪 SAIL & WAVE》V2.2，以藏青 / 纸白 / 浪红三色构成界面层级
- 主色：藏青场 `#0E367A` / `#164A94`（页头、页脚、顶部栏、详情 Hero、主按钮、选中态、进度条），纸面 `#EFF4F9`，白卡片 `#FFFFFF`，墨色 `#0B1F3A` / `#304963` / `#5B7086`
- 点缀色：浪红 `#C81B1D` / 深红字 `#A81416`，只用于使用提醒等提醒类小元素，全页面积不超过 1%，不铺红底按钮与色块
- 语义色：成功绿 `#1E7A5F` 只用于成功 / 完成类状态提示
- 形制：圆角 24（壳层 / 面板）/ 14（卡片）/ 8（控件）/ 999（胶囊），三层藏青调投影，内容最大宽度 1240px
- 使用提醒统一由 `src/components/SiteNotice.vue` 渲染，文案来自 `site.config.ts` 的 `notice`：首页显示在搜索栏下方、分类栏上方，详情页内嵌在下载操作区下方，均不可关闭
- 详情页不再设置右侧栏，页面滚动超过 360px 后显示「返回顶部」悬浮按钮
- 主题变量集中在 `src/styles/main.css` 的 `:root`（`--world-*`、`--paper`、`--ink-*`、`--line-*`、`--red-*`、`--radius-*`、`--shadow-*`），换色只改这一处
- 通用品牌占位素材位于 `public/brand/`：
  - `brand-mark.svg`：图形标志，用于页头
  - `brand-wordmark-white.svg`：白色字标，用于深色页头 / 页脚
  - `brand-wordmark.svg`：藏青字标，供浅色背景场景使用（当前页面未引用，可按需保留或删除）
  - `favicon.svg`：浏览器标签页图标

## 七、数据文件初始化（自行创建）

仓库**不包含任何实际使用的 JSON 数据文件**，`site-data/data/*.json` 与 `site-data/software/` 下的安装包、教程均已加入 `.gitignore`。首次使用请自行创建 `site-data/data/software.json` 与 `site-data/data/faq.json`，字段含义可结合第 5.2 节填写。

### 7.1 创建 `site-data/data/software.json`

最小示例（可直接复制后按实际软件修改）：

```json
{
  "categories": [
    { "id": "office", "name": "办公协作", "icon": "💬", "description": "即时通讯与协同办公" },
    { "id": "browser", "name": "浏览器", "icon": "🌐", "description": "网页浏览" }
  ],
  "apps": [
    {
      "id": "demo-app",
      "name": "示例软件",
      "category": "office",
      "summary": "一句话说明这款软件的主要用途。",
      "order": 1,
      "download": {
        "label": "示例软件 Windows 版（64 位）",
        "kind": "installer",
        "file": "software/demo-app/DemoApp_1.0.0_x64.exe",
        "version": "1.0.0",
        "sizeBytes": "128 MB",
        "note": "下载完成后双击运行，按安装向导提示完成安装"
      },
      "tutorial": {
        "src": "software/demo-app/tutorial.pdf"
      }
    }
  ]
}
```

对应的文件目录示例：

```
site-data/
├─ data/
│  ├─ software.json
│  └─ faq.json
└─ software/
   └─ demo-app/
      ├─ DemoApp_1.0.0_x64.exe      ← 实际安装包（或 .zip/.7z/.rar 压缩包）
      └─ tutorial.pdf               ← 使用教程（仅支持 PDF）
```

### 7.2 创建 `site-data/data/faq.json`

最小示例：

```json
{
  "contacts": [
    {
      "name": "IT 支持 · 服务台",
      "role": "工作日 09:00–18:00",
      "phone": "内线 8001",
      "email": "it-support@example.com",
      "remark": "报障时请说明软件名称与报错截图"
    }
  ],
  "faqs": [
    {
      "question": "下载后双击安装包没有反应怎么办？",
      "answer": "先右键选择「以管理员身份运行」；仍无法安装请联系 IT 支持。"
    }
  ]
}
```

### 7.3 检查与替换

- 安装包、教程文件的实际文件名需与 JSON 中 `download.file`、`tutorial.src` 保持一致（教程仅支持 PDF）；文件缺失时 `pnpm run check` 会逐条列出
- 图标一般不需要准备，页面会自动用软件名首字显示（如“钉钉”→ 钉）；如需专属图标，在对应软件文件夹放图片并填写 `icon` 字段
- 替换完真实文件后，把 `download.sizeBytes` 改为实际大小（如 `"128 MB"`），再执行 `pnpm run check` 复查
- 如需快速生成一份演示数据（会重新生成 `site-data/data/software.json`、`faq.json` 与各软件 `tutorial.pdf` 示例，原有文件会被删除），执行 `node scripts/generate-sample-data.mjs --force`