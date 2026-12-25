export type TaskStatus = "done" | "scheduled" | "soon" | "doing" | "overdue";
export type TaskCategory = "blog" | "study" | "project";

export interface PlannerChecklistItem {
    text: string;
    done: boolean;
}

export interface PlannerTask {
    id: string;
    title: string;
    meta?: string;
    description?: string;
    status: TaskStatus;
    startDate: string; // YYYY-MM-DD
    endDate: string;   // YYYY-MM-DD
    hours: number;     // 任务总预估工时（自动按天数分摊到各周）
    href?: string;     // 可选：点击抽屉按钮跳转到关联文章或外部链接
    checklist?: PlannerChecklistItem[];
}

export interface PlannerTrack {
    name: string;
    subtitle: string;
    category: TaskCategory;
    tasks: PlannerTask[];
}

export const statusConfig: Record<
    TaskStatus,
    { label: string; color: string; bgLight: string; bgDark: string }
> = {
    done: {
        label: "已完成",
        color: "#16a34a",
        bgLight: "rgba(22, 163, 74, 0.10)",
        bgDark: "rgba(22, 163, 74, 0.18)",
    },
    scheduled: {
        label: "已排期",
        color: "#1e5f74",
        bgLight: "rgba(30, 95, 116, 0.11)",
        bgDark: "rgba(56, 148, 176, 0.18)",
    },
    soon: {
        label: "即将到期",
        color: "#d97706",
        bgLight: "rgba(217, 119, 6, 0.11)",
        bgDark: "rgba(217, 119, 6, 0.18)",
    },
    doing: {
        label: "进行中",
        color: "#0f766e",
        bgLight: "rgba(15, 118, 110, 0.11)",
        bgDark: "rgba(20, 184, 166, 0.18)",
    },
    overdue: {
        label: "已延期",
        color: "#dc2626",
        bgLight: "rgba(220, 38, 38, 0.10)",
        bgDark: "rgba(220, 38, 38, 0.18)",
    },
};

export const plannerData = {
    breadcrumb: "PLANNING / SCHEDULE",
    title: "近期计划看板",
    loadTitle: "每周投入负荷",
    loadSubtitle: "根据当前窗口与筛选条件下的任务重叠天数自动分摊计算",
    weeklyCapacityHours: 20,
    defaultSpanWeeks: 6,
    filters: [
        { key: "all", label: "全部" },
        { key: "blog", label: "博客开发" },
        { key: "study", label: "阅读与写作" },
        { key: "project", label: "技术实践" },
    ],
    tracks: [
        {
            name: "Arrava 维护与开发",
            subtitle: "Astro · Tailwind CSS",
            category: "blog",
            tasks: [
                {
                    id: "t1",
                    title: "基础布局复刻",
                    meta: "已完成",
                    description: "完成基本的布局复刻，包括顶部 Banner、悬浮导航栏与主网格布局，以及支持基本 markdown 语法格式。",
                    status: "done",
                    startDate: "2026-12-24",
                    endDate: "2026-12-25",
                    hours: 8,
                    checklist: [
                        { text: "重构 MainGridLayout.astro", done: true },
                        { text: "适配卡片压边重叠高度", done: true },
                        { text: "检查移动端响应式折叠", done: true },
                    ],
                },
                {
                    id: "t2",
                    title: "头像翻转热力图",
                    meta: "Git 统计",
                    description: "纯 CSS 3D 翻转头像背面展示近 10 周 Git 提交热力图。",
                    status: "done",
                    startDate: "2026-12-14",
                    endDate: "2026-12-20",
                    hours: 5,
                    checklist: [
                        { text: "解析 git log 提交日期", done: true },
                        { text: "调整正方形 10×7 网格比例", done: true },
                    ],
                },
                {
                    id: "t3",
                    title: "计划看板动态时间轴",
                    meta: "抽屉 · 组合筛选",
                    description: "升级为真实日期驱动的时间轴，支持 4/6/12 周切换、状态组合筛选与详情抽屉。",
                    status: "doing",
                    startDate: "2026-12-21",
                    endDate: "2027-01-03",
                    hours: 12,
                    checklist: [
                        { text: "实现 4/6/12 周跨度切换", done: true },
                        { text: "接入顶部 4 个联动 KPI", done: true },
                        { text: "新增分类 + 状态多选筛选", done: false },
                        { text: "完成任务详情抽屉与本地勾选", done: false },
                    ],
                },
                {
                    id: "t4",
                    title: "部署与域名配置",
                    meta: "Vercel",
                    description: "推送仓库到 GitHub，配置 Vercel 完整历史拉取与自定义域名。",
                    status: "scheduled",
                    startDate: "2027-01-04",
                    endDate: "2027-01-10",
                    hours: 4,
                    checklist: [
                        { text: "本地执行 npm run build 检查", done: false },
                        { text: "更新 astro.config.mjs 的 site 字段", done: false },
                    ],
                },
                {
                    id: "t5",
                    title: "接入搜索与评论",
                    meta: "Pagefind",
                    description: "评估静态全文搜索 Pagefind 并接入轻量评论组件。",
                    status: "scheduled",
                    startDate: "2027-01-18",
                    endDate: "2027-01-31",
                    hours: 10,
                },
            ],
        },
        {
            name: "专栏写作",
            subtitle: "Markdown · 内容集合",
            category: "study",
            tasks: [
                {
                    id: "t6",
                    title: "补全归档页筛选",
                    meta: "延期 2 天",
                    description: "检查分类与标签跳转归档页时的空状态与清除筛选按钮。",
                    status: "overdue",
                    startDate: "2026-12-09",
                    endDate: "2026-12-15",
                    hours: 4,
                    checklist: [
                        { text: "验证 ?category= 筛选参数", done: true },
                        { text: "补充无匹配结果提示", done: false },
                    ],
                },
                {
                    id: "t7",
                    title: "Markdown 语法测试篇",
                    meta: "已发布",
                    description: "覆盖 LaTeX、GFM 表格、5 类提示框与 Expressive Code 的综合验收文章。",
                    status: "done",
                    startDate: "2026-12-21",
                    endDate: "2026-12-25",
                    hours: 6,
                    href: "/posts/markdown-showcase/",
                    checklist: [
                        { text: "检查 KaTeX 行内与块级公式", done: true },
                        { text: "验证 5 种提示框配色", done: true },
                    ],
                },
                {
                    id: "t8",
                    title: "CSS 变量与主题色",
                    meta: "周五截稿",
                    description: "整理 Arrava 里基于 oklch 色相变量的明暗双色方案笔记。",
                    status: "soon",
                    startDate: "2026-12-28",
                    endDate: "2027-01-03",
                    hours: 6,
                    checklist: [
                        { text: "梳理变量命名清单", done: false },
                        { text: "补充明暗对比截图", done: false },
                    ],
                },
                {
                    id: "t9",
                    title: "年终建站复盘",
                    meta: "草稿待定",
                    description: "回顾从零搭建静态博客的插件取舍与性能优化心得。",
                    status: "scheduled",
                    startDate: "2027-01-11",
                    endDate: "2027-01-17",
                    hours: 5,
                },
            ],
        },
        {
            name: "工具链与排版",
            subtitle: "LaTeX · 插件链",
            category: "project",
            tasks: [
                {
                    id: "t10",
                    title: "统一提示框与公式样式",
                    meta: "KaTeX · Admonition",
                    description: "修复 prose 默认引号与反引号，补齐 5 类提示框视觉区分。",
                    status: "done",
                    startDate: "2026-12-14",
                    endDate: "2026-12-22",
                    hours: 7,
                },
                {
                    id: "t11",
                    title: "图片资源迁移",
                    meta: "整理 public/",
                    description: "统一压缩 Banner 与头像体积并归类到 public/images/。",
                    status: "soon",
                    startDate: "2026-12-28",
                    endDate: "2027-01-02",
                    hours: 3,
                },
                {
                    id: "t12",
                    title: "Lighthouse 性能优化",
                    meta: "排查打包体积",
                    description: "优化字体加载、图片 lazy 属性及 CSS 精简。",
                    status: "scheduled",
                    startDate: "2027-01-11",
                    endDate: "2027-01-24",
                    hours: 8,
                },
            ],
        },
        {
            name: "长期实验",
            subtitle: "可视化 · 工程实践",
            category: "project",
            tasks: [
                {
                    id: "t13",
                    title: "零依赖 SVG 图表组件",
                    meta: "已完成初版",
                    description: "用纯 SVG 贝塞尔曲线与半圆弧线实现 /stats/ 看板。",
                    status: "done",
                    startDate: "2026-12-01",
                    endDate: "2026-12-18",
                    hours: 14,
                },
                {
                    id: "t14",
                    title: "看板详情抽屉与清单",
                    meta: "第二批迭代",
                    description: "支持点击任意任务弹出抽屉面板，并在本地记住勾选状态。",
                    status: "doing",
                    startDate: "2026-12-24",
                    endDate: "2027-01-12",
                    hours: 12,
                },
                {
                    id: "t15",
                    title: "跨设备样式巡检",
                    meta: "桌面与移动端",
                    description: "逐页排查窄屏滚动、暗黑对比度与目录定位。",
                    status: "scheduled",
                    startDate: "2027-01-25",
                    endDate: "2027-02-07",
                    hours: 6,
                },
            ],
        },
    ] satisfies PlannerTrack[],
};