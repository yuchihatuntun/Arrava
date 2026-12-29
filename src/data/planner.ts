import plannerJson from "./planner.json";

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
    priority?: "high" | "medium" | "low"; // 可选：优先级（缺省按 medium 处理）
    tags?: string[];   // 可选：任务标签
    checklist?: PlannerChecklistItem[];
}

export interface PlannerTrack {
    name: string;
    subtitle: string;
    category: TaskCategory;
    tasks: PlannerTask[];
}

export interface PlannerFilter {
    key: string;
    label: string;
}

export interface PlannerData {
    breadcrumb: string;
    title: string;
    loadTitle: string;
    loadSubtitle: string;
    weeklyCapacityHours: number;
    defaultSpanWeeks: number;
    filters: PlannerFilter[];
    tracks: PlannerTrack[];
}

// 固定的样式 / 状态枚举映射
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

// 纯数据唯一数据源：src/data/planner.json
// 这里只做类型收窄并重新导出，Astro 页面 / 搜索索引 / 年度统计的调用方式保持不变
export const plannerData = plannerJson as unknown as PlannerData;
