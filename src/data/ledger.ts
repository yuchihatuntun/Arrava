import rawLedger from "./ledger.json";

export type LedgerType = "expense" | "income" | "subscription";
export type LedgerStatus = "active" | "paid" | "paused" | "cancelled" | "";

export interface LedgerEntry {
    id: string;
    type: LedgerType;
    title: string;
    /** 金额始终存正数，收支方向由 type 区分 */
    amount: number;
    currency: string;
    category: string;
    account: string;
    date: string; // YYYY-MM-DD
    cycle: "" | "monthly" | "yearly";
    status: LedgerStatus;
    note: string;
}

export interface LedgerConfig {
    currency: string;
    categories: string[];
    accounts: string[];
}

export interface LedgerData {
    config: LedgerConfig;
    budget: number;
    entries: LedgerEntry[];
}

export interface CategoryStat {
    category: string;
    amount: number;
    count: number;
    percent: number;
}

export interface MonthSummary {
    count: number;
    expense: number;
    income: number;
    remaining: number;
    spentRatio: number;
    dailyBudget: number;
    entries: LedgerEntry[];
}

/** 金额保留两位小数，规避 JS 浮点误差 */
export function roundMoney(value: number): number {
    return Math.round(Number(value || 0) * 100) / 100;
}

export const ledgerConfig: LedgerConfig = rawLedger.config as LedgerConfig;
export const ledgerBudget: number = roundMoney(rawLedger.budget);
export const ledgerEntries: LedgerEntry[] = (rawLedger.entries as LedgerEntry[])
    .map((entry) => ({
        ...entry,
        amount: roundMoney(Math.abs(Number(entry.amount) || 0)),
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

export const ledgerData: LedgerData = {
    config: ledgerConfig,
    budget: ledgerBudget,
    entries: ledgerEntries,
};

/** 按月汇总（不传 entries 时使用 ledger.json 中的默认流水） */
export function getMonthSummary(
    entries: LedgerEntry[] = ledgerEntries,
    year: number,
    monthIndex: number,
    budget: number = ledgerBudget,
): MonthSummary {
    const prefix = `${year}-${String(monthIndex + 1).padStart(2, "0")}-`;
    const monthEntries = entries.filter((e) => e.date.startsWith(prefix));

    let expense = 0;
    let income = 0;
    for (const e of monthEntries) {
        if (e.type === "income") {
            income += Math.abs(e.amount);
        } else if (e.status !== "paused" && e.status !== "cancelled") {
            expense += Math.abs(e.amount);
        }
    }
    expense = roundMoney(expense);
    income = roundMoney(income);

    const remaining = roundMoney(budget - expense);
    const spentRatio = budget > 0 ? Math.min(100, Math.round((expense / budget) * 100)) : 0;

    const now = new Date();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const isCurrentMonth = now.getFullYear() === year && now.getMonth() === monthIndex;
    const daysLeft = isCurrentMonth ? Math.max(1, daysInMonth - now.getDate() + 1) : daysInMonth;
    const dailyBudget = remaining > 0 ? roundMoney(remaining / daysLeft) : 0;

    return {
        count: monthEntries.length,
        expense,
        income,
        remaining,
        spentRatio,
        dailyBudget,
        entries: [...monthEntries].sort((a, b) => b.date.localeCompare(a.date)),
    };
}

/** 按分类统计（默认统计支出，可限定年月） */
export function getCategoryStats(
    entries: LedgerEntry[] = ledgerEntries,
    options: { year?: number; monthIndex?: number; type?: "expense" | "income" | "all" } = {},
): CategoryStat[] {
    const { year, monthIndex, type = "expense" } = options;
    const prefix =
        year !== undefined && monthIndex !== undefined
            ? `${year}-${String(monthIndex + 1).padStart(2, "0")}-`
            : "";
    const map = new Map<string, { amount: number; count: number }>();

    for (const e of entries) {
        if (prefix && !e.date.startsWith(prefix)) continue;
        if (type === "income" && e.type !== "income") continue;
        if (type === "expense" && e.type === "income") continue;
        if (e.type !== "income" && (e.status === "paused" || e.status === "cancelled")) continue;

        const category = e.category || "未分类";
        const current = map.get(category) || { amount: 0, count: 0 };
        current.amount += Math.abs(e.amount);
        current.count += 1;
        map.set(category, current);
    }

    const total = roundMoney([...map.values()].reduce((sum, item) => sum + item.amount, 0));
    return [...map.entries()]
        .map(([category, item]) => ({
            category,
            amount: roundMoney(item.amount),
            count: item.count,
            percent: total > 0 ? roundMoney((item.amount / total) * 100) : 0,
        }))
        .sort((a, b) => b.amount - a.amount);
}

/** 预算详情：在月汇总基础上补充已用 / 剩余百分比 */
export function getBudgetStatus(
    entries: LedgerEntry[] = ledgerEntries,
    year: number,
    monthIndex: number,
    budget: number = ledgerBudget,
) {
    const summary = getMonthSummary(entries, year, monthIndex, budget);
    const remainingPercent =
        budget > 0
            ? roundMoney(Math.min(100, Math.max(0, (summary.remaining / budget) * 100)))
            : 0;
    return {
        ...summary,
        budget,
        usedPercent: summary.spentRatio,
        remainingPercent,
    };
}

/** 预算剩余百分比（0～100） */
export function getBudgetRemainingPercent(
    entries: LedgerEntry[] = ledgerEntries,
    year: number,
    monthIndex: number,
    budget: number = ledgerBudget,
): number {
    return getBudgetStatus(entries, year, monthIndex, budget).remainingPercent;
}

/** 全部流水的收支合计（金额正数、按 type 汇总） */
export function getEntryTotals(entries: LedgerEntry[] = ledgerEntries) {
    let expense = 0;
    let income = 0;
    for (const e of entries) {
        if (e.type === "income") income += Math.abs(e.amount);
        else if (e.status !== "paused" && e.status !== "cancelled") expense += Math.abs(e.amount);
    }
    return {
        expense: roundMoney(expense),
        income: roundMoney(income),
        balance: roundMoney(income - expense),
    };
}
