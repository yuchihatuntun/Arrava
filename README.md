# Arrava

> 记录思考、技术与生活。

Arrava 是一个基于 **Astro 5** 的个人站点：不只是博客，还整合了图文笔记墙、计划看板、本地优先记账本、年度数据票根，以及可选的 AI 检索与笔记问答能力。默认静态构建、无数据库依赖，个人数据主要保存在浏览器 `localStorage` 与仓库文件里。

## ✨ 功能概览

### 博客与阅读

- **静态文章系统**：Markdown 内容集合（`src/content/posts/`），支持草稿（生产构建自动过滤）、标签、分类、封面图、更新日期。
- **文章卡片**：有封面时整张封面即进入按钮（悬停变暗 + 箭头 + 轻微放大）；无封面保留右侧箭头按钮。
- **文章详情页**：顶部封面大图、右侧目录（TOC）、上下篇导航、版权声明、字数与预计阅读时长。
- **Markdown 增强**：GFM、脚注、任务列表、KaTeX 数学公式、Emoji、换行、标题锚点、外链新窗口打开、Expressive Code 代码块（行号、可折叠段落）、自定义提示框（`:::note` / `:::tip` / `:::important` / `:::warning` / `:::caution`）。
- **归档页**：按年份归档，支持通过 `?tag=`、`?category=`、`?uncategorized=true` 筛选。
- **首页**：分页文章列表 + 侧栏（个人资料、分类、标签、活动热力图等）。

### 主题与外观

- **明暗模式**：手写液态玻璃切换按钮，状态存入 `localStorage("theme")`。
- **主题色相**：导航栏调色板（`ThemePalette.astro`）提供彩虹色相滑块、恢复默认、6 个预设（默认青 / 新春红 / 圣诞松 / 中秋金 / 樱花粉 / 万圣橙）。
- **防闪烁**：`Layout.astro` 在 `<head>` 内联脚本中提前恢复 `--hue` 与 `data-festival`，刷新不闪回默认配色。
- **节日氛围**：`main.css` 通过 `:root[data-festival="..."]` 覆盖页面底色；色相仍可由滑块自由拖动。
- **配色变量**：`src/styles/variables.styl` 中所有颜色基于 `oklch(... var(--hue))` 派生，改一个色相即可整体换肤。

### 全局搜索（本地 + AI）

- 构建时自动生成静态索引 [`/search.json`](src/pages/search.json.ts)，汇总博客文章、计划看板任务、图文笔记。
- 导航栏搜索框（`SearchBar.astro`）：
  - 桌面端胶囊输入框 + 下拉结果，移动端图标展开输入；
  - `Ctrl / Cmd + K` 或 `/` 快速聚焦；
  - `↑ / ↓` 选择、`Enter` 跳转、`Esc` / 点击空白关闭；
  - 空格分词 AND 匹配、`#标签` 搜索、关键词高亮、类型筛选（全部 / 文章 / 计划 / 笔记）；
  - 结果可带参数跳转并自动打开对应详情：`/planner/?task=...`、`/notes/?note=...`、`/ledger/?date=YYYY-MM-DD`。
- **AI 模式**（`✦ AI` 按钮）：本地粗筛候选后请求 `/api/ai-search`，由大模型给出总结与推荐，模型只返回候选 `id`，前端通过本地 `idMap` 还原真实链接；可选「附带本地账单摘要」。本地开发时没有该接口会自动回退到本地结果。

### 图文笔记墙（`/notes/`）

- 分类频道栏、卡片墙、图片/文字封面、点赞（本地记录，key：`arrava-notes-liked`）。
- 点击打开弹窗，支持多图切换、`?note=<id>` 自动打开。
- 每篇笔记可唤起右下角的「问 AI」按钮（`NoteAiChat.astro`），针对当前笔记内容提问，回答支持 Markdown 与代码块渲染、代码一键复制，`?note=` 首屏自动打开时也会同步上下文。

### 计划看板（`/planner/`）

- 真实日期驱动的时间轴 / 看板、周投入负荷估算、按分类与状态筛选、前后时间窗口切换。
- 任务抽屉展示状态、起止日期、预估工时与检查清单；勾选进度存本地（key 前缀 `arrava-planner-checklist:`）。
- `?task=<id>` 自动打开对应任务抽屉。
- 任务数据维护在 `src/data/planner.ts`。

### 记账本（`/ledger/`）

- 本地优先：账目与预算保存在浏览器 `localStorage`（`arrava-ledger-entries:v1`、`arrava-ledger-budget:v1`）。
- 日历视图、按日明细、月度汇总、订阅管理、票根样式详情与支出/收入统计。
- 支持 CSV 导入 / 导出，以及从 `/data/ledger.csv` 重新同步。
- `?date=YYYY-MM-DD` 自动定位到对应日期。
- 存储与 CSV 解析逻辑集中在 `src/lib/ledger-store.ts`。

### 年度票根（`/stats/`）

- 用当年博客文章统计（篇数、字数、热门标签）与 `git log` 提交记录生成年度回顾页面。
- 构建时读取 Git 历史，因此部署环境需要保留 `.git` 或完整提交历史；Git 不可用时会降级。

## 🧱 技术栈

| 领域 | 方案 |
| --- | --- |
| 框架 | Astro 5（静态输出） |
| 样式 | Tailwind CSS 3 + Stylus 变量 + 原生 CSS（OKLCH） |
| 交互 | Astro 客户端脚本（TypeScript）+ 原生 DOM；已接入 `@astrojs/svelte`（当前页面以 `.astro` 为主） |
| Markdown | remark / rehype 插件、KaTeX、Expressive Code、remark-directive 自定义提示框 |
| 图标 | `astro-icon`（Material Symbols、Font Awesome） |
| 字体 | Roboto、JetBrains Mono（`@fontsource`） |
| AI 代理 | Vercel Serverless Functions（`api/*.ts`，原生 `fetch` 转发 OpenAI 兼容接口） |

## 🚀 快速开始

环境要求：Node.js 20+（建议），npm（项目使用 `package-lock.json`）。

```bash
# 安装依赖
npm install

# 本地开发（http://localhost:4321）
npm run dev

# 生产构建，输出到 dist/
npm run build

# 预览构建结果
npm run preview

# 类型与 Astro 检查
npm run check
```

> 需要联调 AI 接口时，请使用 `npx vercel dev` 启动（普通 `astro dev` 不会运行 `api/` 下的函数），或直接部署到 Vercel 测试。

## 📁 项目结构

```text
Arrava/
├── api/                         # Vercel Serverless Functions（不参与 Astro 静态构建）
│   ├── ai-search.ts             # POST /api/ai-search  搜索问答与推荐
│   └── ai-chat.ts               # POST /api/ai-chat    单篇笔记问答
├── public/                      # 原样复制的静态资源
│   ├── images/                  # Banner、头像等
│   ├── pdfs/                    # 示例 PDF
│   └── favicon.*
├── src/
│   ├── assets/                  # 内容集合中通过相对路径引用的图片（如文章封面）
│   ├── components/
│   │   ├── control/             # 分页等控件
│   │   ├── widget/              # 侧栏组件：Profile、TOC、分类、标签、热力图等
│   │   ├── Navbar.astro         # 液态玻璃导航栏（搜索 / 调色板 / 明暗切换）
│   │   ├── SearchBar.astro      # 本地搜索 + AI 模式
│   │   ├── ThemePalette.astro   # 色相滑块与节日预设
│   │   ├── NoteAiChat.astro     # 右下角「问 AI」聊天抽屉
│   │   ├── PostCard.astro       # 文章卡片
│   │   ├── PostPage.astro       # 文章列表
│   │   ├── PostMeta.astro       # 文章元信息
│   │   └── Footer.astro / GlobalStyles.astro
│   ├── content/
│   │   ├── config.ts            # 内容集合 schema（posts / spec）
│   │   ├── posts/               # 博客文章 Markdown
│   │   └── spec/about.md        # 关于页内容
│   ├── data/                    # 站点数据：notes.ts、planner.ts、dashboard.ts、ledger.csv
│   ├── layouts/
│   │   ├── Layout.astro         # HTML 骨架、主题防闪烁脚本
│   │   └── MainGridLayout.astro # Banner + 侧栏 + 主内容布局
│   ├── lib/ledger-store.ts      # 记账本类型、CSV 解析/序列化、localStorage 存取
│   ├── pages/
│   │   ├── [...page].astro      # 首页分页
│   │   ├── posts/[...slug].astro# 文章详情
│   │   ├── archive.astro        # 归档
│   │   ├── stats.astro          # 年度票根
│   │   ├── planner.astro        # 计划看板
│   │   ├── notes.astro          # 图文笔记墙
│   │   ├── ledger.astro         # 记账本
│   │   ├── about.astro          # 关于
│   │   └── search.json.ts       # 构建时生成 /search.json 索引
│   ├── plugins/remark-admonition.mjs
│   ├── styles/
│   │   ├── variables.styl       # 颜色变量与明暗主题
│   │   └── main.css             # 组件样式、滑块、节日主题、动画
│   ├── utils/                   # 内容/日期/URL/年度统计工具
│   ├── constants/               # 分页、布局尺寸等常量
│   ├── types/                   # 配置类型
│   └── config.ts                # 站点、导航、个人资料、版权配置
├── astro.config.mjs             # Astro 集成与 Markdown 管线
├── tailwind.config.cjs
├── postcss.config.mjs
└── package.json
```

## 🗺️ 路由一览

| 路径 | 说明 |
| --- | --- |
| `/` | 首页文章列表（分页） |
| `/posts/<slug>/` | 文章详情（含封面、TOC、上下篇、AI 问答入口） |
| `/archive/` | 按年份归档，支持 `?tag=` / `?category=` / `?uncategorized=true` |
| `/stats/` | 年度票根与数据统计 |
| `/planner/` | 计划看板，支持 `?task=<id>` |
| `/notes/` | 图文笔记墙，支持 `?note=<id>` |
| `/ledger/` | 记账本，支持 `?date=YYYY-MM-DD` |
| `/about/` | 关于页（读取 `src/content/spec/about.md`） |
| `/search.json` | 构建时生成的静态搜索索引 |
| `/api/ai-search` | Vercel Function：AI 搜索 |
| `/api/ai-chat` | Vercel Function：笔记问答 |

## ⚙️ 配置说明

### 站点配置（`src/config.ts`）

- `siteConfig`：站点标题、副标题、语言、`themeColor.hue`（默认色相，0~360）、Banner（开关、图片、位置、署名）、TOC 深度、favicon。
- `navBarConfig`：导航链接，可使用 `LinkPreset` 或自定义 `{ name, url, external }`。
- `profileConfig`：头像、昵称、简介、社交链接。
- `licenseConfig`：文章版权声明（默认 CC BY-NC-SA 4.0）。

> 提示：调色板组件 `ThemePalette.astro` 中的 `DEFAULT_HUE` 目前为 `195`，而 `config.ts` 的 `themeColor.hue` 当前为 `8`。如果你希望两者一致，请同步修改这两处。

其他可调项：

- `src/constants/constants.ts`：每页文章数 `PAGE_SIZE`、Banner 高度等。
- `astro.config.mjs`：`site`（部署域名）、Markdown 插件、Expressive Code 主题与行号等。
- `src/data/`：笔记、计划任务、仪表盘与示例账目数据。

### 内容集合（`src/content/config.ts`）

文章位于 `src/content/posts/`，frontmatter 示例：

```yaml
---
title: "文章标题"
published: 2026-12-25
updated: 2026-12-26          # 可选
draft: false                 # 生产构建会过滤 draft: true
description: "用于列表、SEO 与搜索索引的摘要"
cover: ../../assets/images/cover-01.png   # 可选，相对路径图片
tags: ["Astro", "Markdown"]
category: "建站记录"
lang: "zh_CN"
---
```

- `cover` 使用 Astro 的 `image()` 校验，推荐放在 `src/assets/images/` 并用相对路径引用。
- 关于页正文在 `src/content/spec/about.md`。

### 页面数据（`src/data/`）

- **图文笔记（`notes.ts`）**：`{ id, title, content, category, tags?, date, location?, likes, images?, textCover? }`；`content` 支持换行与 `#标签`。
- **计划看板（`planner.ts`）**：`plannerData.tracks[].tasks[]`（`id / title / status / startDate / endDate / hours / checklist? / href? / meta? / description?`），状态样式在 `statusConfig`。
- **首页仪表盘（`dashboard.ts`）**：年度目标、月度活跃、成长趋势、近期投入等展示数据。
- **记账示例（`ledger.csv`）**：账单 CSV 示例；页面运行时会从 `/data/ledger.csv` 拉取初始数据，请将示例复制到 `public/data/ledger.csv`（当前仓库尚未放置该副本，缺失时记账页会回退为空数据，仅使用浏览器本地记录）。

## 🤖 AI 功能与部署

### 接口

- `POST /api/ai-search`
  - 请求：`{ query, candidates: [{ id, kind, title, date?, category?, snippet? }] }`
  - 响应：`{ answer, picks: [{ id, reason }], fallback? }`
  - 仅接受前 6 条候选并截断字段长度，模型只返回候选 `id`。
- `POST /api/ai-chat`
  - 请求：`{ title, context, messages: [{ role: "user" | "assistant", content }] }`
  - 响应：`{ reply }`
  - 上下文最多 8000 字，只保留最近 8 条消息（每条 1500 字）。

两个接口都只接受 POST，通过原生 `fetch` 转发到 OpenAI 兼容的 `/chat/completions` 端点，不依赖 `openai` SDK。

### 环境变量（在 Vercel 后台配置）

| 变量 | 必需 | 说明 |
| --- | --- | --- |
| `LLM_API_KEY` | 是 | 模型服务密钥，只在服务端读取 |
| `LLM_BASE_URL` | 否 | 默认 `https://tokenhub.tencentmaas.com/v1` |
| `LLM_MODEL` | 否 | 默认 `hy4-flash` |
| `AI_ACCESS_PIN` | 否 | 设置后为接口启用访问口令；前端第一次会弹窗输入，并缓存在浏览器 `localStorage("arrava-ai-pin")` |

请勿把任何密钥写进前端代码或提交到仓库；仓库中只保存读取环境变量的逻辑。

### 部署到 Vercel

1. 将仓库推送到 GitHub 并导入 Vercel（Framework Preset 选择 Astro）。
2. Build Command：`npm run build`；Output Directory：`dist`。
3. `api/` 目录下的文件会自动成为 Serverless Functions（`/api/ai-search`、`/api/ai-chat`），无需放入 `src/pages/`，从而保持站点纯静态构建。
4. 在 Vercel 项目设置中配置上表环境变量。
5. 上线后把 [astro.config.mjs](astro.config.mjs) 里的 `site` 改为你的真实域名。
6. 如果没有在普通浏览器环境运行过记账页，请确保 `public/data/ledger.csv` 存在，否则“同步 CSV”会失败。

本地若要同时调试页面和 AI 接口，使用 `npx vercel dev` 而不是 `npm run dev`。

## 🧠 值得注意的实现细节

- **主题防闪烁**：`Layout.astro` 在样式表前内联恢复 `arrava-hue` / `arrava-festival`，随后脚本再处理明暗模式，并兼容旧的 `hue` key。
- **搜索索引**：`/search.json` 只包含文章、计划任务、笔记；账单只在 AI 模式勾选「附带本地账单摘要」时从浏览器本地账目（或 `/data/ledger.csv`）追加。
- **`localStorage` 键名**：`theme`、`arrava-hue`、`arrava-festival`、`arrava-ai-pin`、`arrava-notes-liked`、`arrava-planner-checklist:<taskId>`、`arrava-ledger-entries:v1`、`arrava-ledger-budget:v1`。
- **悬浮聊天按钮**：`NoteAiChat` 会把根节点移到 `document.body`，避免被带 `transform` 动画的祖先改变 `position: fixed` 的定位基准，因此在文章页和笔记页都固定在视口右下角。
- **数据无后端**：除 AI 接口外，站点没有服务端存储；点赞、清单勾选、账目、主题、访问口令等均保存在浏览器本地，换设备不会同步。
- **图片处理**：文章封面使用 `astro:assets` 的 `<Image>` 自动优化。

## 📄 许可

- 站点内容默认采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)（可在 `src/config.ts` 的 `licenseConfig` 中调整）。
- 代码部分请以仓库实际声明为准。

---

如果这个项目对你有帮助，欢迎给 [GitHub 仓库](https://github.com/yuchihatuntun/Arrava) 点个 ⭐。
