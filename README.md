# Arrava

基于 Astro 5 的静态个人站点，包含博客文章、图文笔记、计划看板、记账和年度统计页面。

## 环境要求

- Node.js 20 或更高版本
- npm（项目使用 `package-lock.json`）
- Git（年度统计页面 `/stats/` 会读取 `git log`；没有 Git 历史时会降级显示）

## 本地运行

在项目根目录执行：

```bash
npm install
npm run dev        # 开发服务器，默认 http://localhost:4321
npm run build      # 构建静态站点到 dist/
npm run preview    # 预览构建结果
npm run check      # Astro / TypeScript 检查
```

## 站点配置

主要配置在 `src/config.ts`：

- `siteConfig`：站点标题、副标题、语言、默认色相 `themeColor.hue`、Banner、TOC、favicon
- `navBarConfig`：导航链接
- `profileConfig`：头像、昵称、简介、社交链接
- `licenseConfig`：文章版权声明

其他配置：

- `astro.config.mjs`：`site` 域名、Markdown 插件、Expressive Code 等
- `src/constants/constants.ts`：每页文章数 `PAGE_SIZE`、Banner 高度等

## 内容与数据

### 博客文章

文章放在 `src/content/posts/`，frontmatter 字段：

```yaml
---
title: "文章标题"
published: 2026-12-25
updated: 2026-12-26        # 可选
draft: false               # 生产构建会过滤 draft: true
description: "摘要"
cover: ../../assets/images/cover-01.png   # 可选
tags: ["Astro", "Markdown"]
category: "建站记录"
lang: "zh_CN"
---
```

- 关于页内容：`src/content/spec/about.md`
- 文章封面等通过相对路径引用的图片放在 `src/assets/images/`
- 文章详情页封面使用 `astro:assets` 的 `Image` 组件

### 页面数据

- 计划看板：`src/data/planner.json`（`planner.ts` 负责类型、状态配置和导出）
- 图文笔记：`src/data/rednotes.json`（`rednotes.ts` 负责类型和导出）
- 记账：`src/data/ledger.json`（`ledger.ts` 负责类型、纯计算函数和导出）
- 首页仪表盘展示数据：`src/data/dashboard.ts`
- 笔记配图：`public/images/rednotes/`，JSON 中保存网页路径 `/images/rednotes/xxx`

`/notes/` 会展示图文笔记；生产构建会过滤 `draft: true`，`pinned: true` 排在前面。记账页面在浏览器本地存储为空时，会尝试读取远程 `/data/ledger.csv`，读取失败则使用 `ledger.json` 的默认流水。

### 搜索索引

`src/pages/search.json.ts` 在构建时生成 `/search.json`，包含博客文章、计划任务和图文笔记；前端搜索框从该文件读取数据。搜索框的 AI 模式会调用 `/api/ai-search`，笔记页的“问 AI”会调用 `/api/ai-chat`。

## 部署

### 静态部署

站点是纯静态输出，`npm run build` 后把 `dist/` 部署到任意静态托管即可。

部署前按实际域名修改 `astro.config.mjs` 的 `site`。

### Vercel 部署

1. 将仓库导入 Vercel，Framework Preset 选择 Astro
2. Build Command：`npm run build`
3. Output Directory：`dist`
4. `api/` 下的 `ai-search.ts`、`ai-chat.ts` 会作为 Vercel Functions 暴露为 `/api/ai-search`、`/api/ai-chat`
5. 如需 AI 功能，在 Vercel 环境变量中配置：

| 变量 | 必需 | 说明 |
| --- | --- | --- |
| `LLM_API_KEY` | 否（使用 AI 功能时必需） | OpenAI 兼容接口密钥，只在服务端读取 |
| `LLM_BASE_URL` | 否 | 默认 `https://tokenhub.tencentmaas.com/v1` |
| `LLM_MODEL` | 否 | 默认 `hy4-flash` |
| `AI_ACCESS_PIN` | 否 | 设置后前端请求需要携带 `x-ai-pin`，界面会提示输入并存入浏览器本地 |

本地需要联调 AI 接口时使用 `npx vercel dev`；普通 `npm run dev` 不运行 `api/` 下的函数，前端会回退到本地结果。

年度统计页 `/stats/` 在构建时读取 `git log`，部署环境需要保留 Git 提交历史。

## 用 Obsidian 本地编辑（arrava-studio 插件）

`arrava-studio` 是一个 Obsidian 桌面端插件，直接读写本仓库中的 Markdown 和 JSON 数据，方便在本地编辑后提交。

### 准备

1. 安装 Obsidian 桌面版（manifest 要求 1.5.0 及以上）
2. 在 Obsidian 中把 **Arrava 项目根目录** 作为 Vault 打开（根目录下已有 `.obsidian/plugins/arrava-studio/`）
3. 打开 设置 → 第三方插件，关闭安全模式并启用 `Arrava Studio`

如果需要从单独的插件仓库部署到其他 Vault：

```bash
cd <你的Vault>/.obsidian/plugins
git clone <arrava-studio 仓库地址> arrava-studio
```

然后在 Obsidian 中启用该插件。插件为桌面端专用。

### 插件构建

插件源码在 `.obsidian/plugins/arrava-studio/src/`，样式在 `styles/`，通过 esbuild 生成 `main.js` 和 `styles.css`：

```bash
cd .obsidian/plugins/arrava-studio
npm install        # 仅首次，安装 esbuild
npm run build      # 等价于 node build.mjs
```

修改插件源码后需要重新构建，并在 Obsidian 中按 `Cmd+R` 重载或关闭再开启插件。Obsidian 不会自动热重载插件文件。

### 插件功能入口

安装后可在左侧 Ribbon、命令面板或 Home 页顶部工具栏打开以下主标签页：

- **Posts（Home）**：文章卡片画廊、搜索、筛选、分组、健康检查状态点、右键菜单（更换封面、复制路由、切换草稿、重命名/移动、文件管理器定位、删除）和标签/分类点击筛选
- **Planner 工作台**：读写 `src/data/planner.json`，列表/分组视图、看板视图、任务与轨道编辑、状态切换、子清单勾选、排序拖拽、筛选和保存
- **RedNotes 工作台**：读写 `src/data/rednotes.json`，图片管理（复制到 `public/images/rednotes/`、封面选择、排序）、标题正文、话题标签、发布设置、发布人信息、预置评论和手机/封面预览
- **Ledger 工作台**：读写 `src/data/ledger.json`，快速记账、月份概览、分类占比、筛选、CSV 导出、JSON 合并导入、按日分组列表和行内编辑

此外插件提供：

- 新建文章弹窗（含 frontmatter、封面、正文模板和实时预览），写入 `src/content/posts/`
- 为文章选择封面图（复制/写入 frontmatter 的 `cover`）
- 编辑器顶部封面横幅
- 阅读视图下 `:::note` 等提示框和 Expressive Code 元数据增强
- 实时预览下的代码块标题、行高亮和提示框装饰
- 插入提示框、代码块等快捷片段命令

插件写入的数据文件：

- `src/content/posts/*.md`
- `src/data/planner.json`
- `src/data/rednotes.json`
- `src/data/ledger.json`
- `public/images/rednotes/`（笔记图片和头像）
- `src/assets/images/`（文章封面）

### 编辑流程

1. 终端在项目根目录运行 `npm run dev`，打开 `http://localhost:4321` 预览
2. 用 Obsidian 打开同一目录，在插件中编辑文章/笔记/计划/账目
3. 保存后插件直接写回对应文件（多数视图带自动保存和“最近保存”提示）
4. 确认页面无误后，按正常 Git 流程提交和推送

浏览器端的主题、点赞、部分记账缓存等仍保存在 `localStorage`；插件工作台直接修改仓库文件，不受浏览器缓存影响。
