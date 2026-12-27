---
title: Arrava Markdown 排版与语法测试
published: 2026-12-25
description: 一篇用来验证 Arrava 全套 Remark / Rehype 插件渲染效果的综合测试文章。
cover: ../../assets/images/cover-01.png
tags: [Markdown, Astro, LaTeX, 测试]
category: 建站记录
draft: false
---

这篇文章用于一次性验收 **Arrava** 目前配置的所有 Markdown 扩展语法。你可以顺便检查左侧目录（TOC）、标题旁的 `#` 锚点以及明暗模式切换后的配色表现。

## 1. 基础文本、Emoji 与换行

这里包含 **粗体**、*斜体*、***粗斜体***、~~删除线~~ 以及行内代码 `npm run build`。
上面这句后面只按了一次回车（没有空行），如果 `remark-breaks` 生效，这里应该直接换行。

常用的 Emoji 短代码测试：:rocket: :sparkles: :memo: :art: :white_check_mark:

外部链接测试（应自动在新标签页打开）：[Astro 官方文档](https://astro.build) 和 [KaTeX 支持的函数列表](https://katex.org/docs/supported.html)。

> 这是一段普通的引用块（`blockquote`）。
>
> 用来区分它和下面带标题、带色条的 `:::note` 提示框样式。

---

## 2. 提示框（Admonitions）

下面覆盖了 `remark-admonition.mjs` 中定义的全部 5 种提示框类型：

:::note
这是默认的 `note` 提示框，适合用来记录补充说明或背景信息。
:::

:::tip[自定义标题：小技巧]
使用 `:::tip[标题]` 可以覆盖默认标题，用来写快捷键、踩坑经验或实用建议。
:::

:::important
这是 `important` 提示框，用于强调不能遗漏的关键步骤或配置项。
:::

:::warning
这是 `warning` 提示框，比如提醒修改 `astro.config.mjs` 后需要重启开发服务器。
:::

:::caution
这是 `caution` 提示框，适合提示可能造成构建失败或数据丢失的破坏性操作。
:::

---

## 3. LaTeX 数学公式

### 3.1 行内公式

在正文中可以直接嵌入欧拉恒等式 $e^{i\pi} + 1 = 0$，或者离散时间信号的采样关系 $x[n] = x_a(nT_s)$，也可以写一个简单的矩阵片段 $\mathbf{A} \in \mathbb{R}^{m \times n}$。

### 3.2 块级公式

傅里叶变换对：

$$X(\omega) = \int_{-\infty}^{\infty} x(t) e^{-j\omega t} \, \mathrm{d}t, \qquad x(t) = \frac{1}{2\pi} \int_{-\infty}^{\infty} X(\omega) e^{j\omega t} \, \mathrm{d}\omega$$

一个稍微宽一点的方程组与矩阵（顺便用来测试移动端 `.katex-display` 的横向滚动是否正常）：

$$\begin{bmatrix} y_1 \\ y_2 \\ y_3 \end{bmatrix} = \begin{bmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{bmatrix} \begin{bmatrix} x_1 \\ x_2 \\ x_3 \end{bmatrix} + \begin{bmatrix} b_1 \\ b_2 \\ b_3 \end{bmatrix}$$

---

## 4. 代码块增强（Expressive Code）

### 4.1 带文件名标题与高亮行

```ts title="src/config.ts" {3-4}
export const siteConfig = {
	title: "Arrava",
	themeColor: {
		hue: 195,
		fixed: false,
	},
};
```

### 4.2 长代码折叠与行号

下面这段代码测试了 `@expressive-code/plugin-collapsible-sections` 的折叠区域（`collapse={4-8}`）：

```python title="fft_demo.py" collapse={4-8}
import numpy as np

fs = 1000
t = np.linspace(0, 1, fs, endpoint=False)
f1, f2 = 50, 120
sig = np.sin(2 * np.pi * f1 * t) + 0.5 * np.sin(2 * np.pi * f2 * t)
window = np.hanning(len(sig))
sig_win = sig * window

spectrum = np.abs(np.fft.rfft(sig_win))
freqs = np.fft.rfftfreq(len(sig), d=1 / fs)
print(f"Peak freq: {freqs[np.argmax(spectrum)]:.1f} Hz")
```

### 4.3 终端命令

```bash title="Terminal" showLineNumbers=false
npm run dev
npm run build
```

---

## 5. GFM 表格、列表与任务清单

### 5.1 表格

| 插件名称 | 作用 | 状态 |
| :--- | :--- | :---: |
| `remark-math` + `rehype-katex` | 解析并渲染 LaTeX 公式 | :white_check_mark: |
| `remark-gfm` | 表格、删除线、任务清单、脚注 | :white_check_mark: |
| `remark-admonition` | `:::note` 等 5 类提示框 | :white_check_mark: |
| `astro-expressive-code` | 代码标题栏、行号、高亮、折叠、复制 | :white_check_mark: |
| `rehype-external-links` | 外链自动新标签页打开 | :white_check_mark: |

### 5.2 嵌套列表与任务清单

* 布局与交互
  1. 全宽顶部 Banner 与悬浮导航栏
  2. 头像悬停 3D 翻转显示提交热力图
  3. 左侧吸顶目录（TOC）滚动高亮
* 验收清单
  - [x] 安装全部 Remark / Rehype 插件
  - [x] 在 `astro.config.mjs` 注册插件链
  - [x] 在 `Layout.astro` 引入 KaTeX 样式
  - [ ] 补全 `.custom-md` 中表格、长公式与提示框的 CSS 样式

---

## 6. 脚注

这里是带有脚注标记的一句话[^1]，再加第二个脚注测试连续编号[^2]。

[^1]: 这是第一个脚注的内容，会由 `remark-gfm` 自动汇总到文章底部。
[^2]: 脚注里同样可以放行内代码 `katex.css` 或 [链接](https://github.com)。

## PDF 阅读支持

<iframe
  src="/pdfs/note.pdf"
  width="100%"
  height="680px"
  style="border: 1px solid var(--line-divider); border-radius: 0.75rem;"
></iframe>