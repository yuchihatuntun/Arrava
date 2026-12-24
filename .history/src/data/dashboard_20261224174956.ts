export const dashboardData = {
    // 顶部 3 个 KPI 中的手动项（文章数、总字数会自动从 posts 统计）
    annualGoalLabel: "年度写作目标",
    annualGoalTarget: 24, // 目标篇数（用于半圆进度条）

    // 左侧上方：近 6 个月活跃柱状图（如：写作 / 提交 / 学习次数）
    monthlyActivityTitle: "月度活跃概览",
    monthlyActivitySubtitle: "近 6 个月更新与提交频率",
    monthlyActivity: [
        { label: "7月", value: 12 },
        { label: "8月", value: 8 },
        { label: "9月", value: 15 },
        { label: "10月", value: 24, highlight: true }, // highlight 会用主题渐变高亮
        { label: "11月", value: 11 },
        { label: "12月", value: 17 },
    ],

    // 左侧下方：累计成长曲线（如：累计笔记/代码字数，单位：k）
    growthTitle: "内容成长趋势",
    growthSubtitle: "近 6 个月累计输出（千字）",
    growthPoints: [
        { label: "7月", value: 4.2 },
        { label: "8月", value: 9.5 },
        { label: "9月", value: 6.8 },
        { label: "10月", value: 14.2 },
        { label: "11月", value: 11.8 },
        { label: "12月", value: 18.6 },
    ],

    // 右侧中部列表：精选记录 / 近期投入方向
    recentHighlightsTitle: "近期投入",
    recentHighlights: [
        {
            name: "Arrava 博客重构",
            period: "12月",
            metric: "v1.0",
            icon: "material-symbols:web-rounded",
            color: "oklch(0.68 0.14 var(--hue))",
        },
        {
            name: "LaTeX 笔记仓库",
            period: "11月 - 12月",
            metric: "持续维护",
            icon: "material-symbols:edit-note-rounded",
            color: "oklch(0.70 0.14 345)",
        },
        {
            name: "算法与信号实践",
            period: "10月 - 12月",
            metric: "已归档",
            icon: "material-symbols:monitoring-rounded",
            color: "oklch(0.65 0.13 160)",
        },
    ],

    // 右侧底部：状态看板（对应图中的 To Do / Running / Complete）
    projectBoard: {
        todo: { label: "计划中", name: "评论与搜索" },
        running: { label: "进行中", name: "Arrava" },
        done: { label: "已完成", name: "基础架构" },
    },
};