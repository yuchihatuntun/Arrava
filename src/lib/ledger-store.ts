import type { LedgerEntry, LedgerStatus, LedgerType } from "../data/ledger";
import { ledgerBudget } from "../data/ledger";

// 类型与纯计算函数统一来自 src/data/ledger.ts
export type { LedgerEntry, LedgerStatus, LedgerType } from "../data/ledger";
export {
    getBudgetRemainingPercent,
    getBudgetStatus,
    getCategoryStats,
    getEntryTotals,
    getMonthSummary,
    ledgerBudget,
    ledgerConfig,
    ledgerData,
    ledgerEntries,
    roundMoney,
} from "../data/ledger";

export const STORAGE_KEY = "arrava-ledger-entries:v1";
export const BUDGET_KEY = "arrava-ledger-budget:v1";
export const DEFAULT_CSV_URL = "/data/ledger.csv";
export const DEFAULT_BUDGET = ledgerBudget;
export const DEFAULT_CURRENCY = "CNY";

export const CSV_HEADERS = [
    "id",
    "type",
    "title",
    "amount",
    "currency",
    "category",
    "account",
    "date",
    "cycle",
    "status",
    "note",
] as const;

export function todayISO(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

export function formatMoney(value: number): string {
    return `¥${Number(value || 0).toLocaleString("zh-CN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export function parseDateLocal(iso: string): Date {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
}

export function toISODate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

export function addDays(iso: string, offset: number): string {
    const d = parseDateLocal(iso);
    d.setDate(d.getDate() + offset);
    return toISODate(d);
}

// 解析单行 CSV（支持双引号包裹逗号与转义双引号）
function splitCSVLine(line: string): string[] {
    const out: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
                cur += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (ch === "," && !inQuotes) {
            out.push(cur);
            cur = "";
        } else {
            cur += ch;
        }
    }
    out.push(cur);
    return out.map((s) => s.trim());
}

export function parseCSV(text: string): LedgerEntry[] {
    const clean = text.replace(/^\uFEFF/, "").trim();
    if (!clean) return [];
    const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) return [];

    const headers = splitCSVLine(lines[0]);
    const idx = (name: string) => headers.indexOf(name);

    const entries: LedgerEntry[] = [];
    for (let i = 1; i < lines.length; i++) {
        const cols = splitCSVLine(lines[i]);
        const get = (name: string) => {
            const k = idx(name);
            return k >= 0 ? cols[k] ?? "" : "";
        };
        const amount = Number.parseFloat(get("amount"));
        const date = get("date");
        if (!date || Number.isNaN(amount)) continue;

        const rawType = get("type");
        const type: LedgerType =
            rawType === "income" || rawType === "subscription" ? rawType : "expense";
        const rawCycle = get("cycle");
        const cycle =
            rawCycle === "monthly" || rawCycle === "yearly" ? rawCycle : "";
        const rawStatus = get("status");
        const status: LedgerStatus =
            rawStatus === "active" ||
                rawStatus === "paid" ||
                rawStatus === "paused" ||
                rawStatus === "cancelled"
                ? rawStatus
                : "";

        entries.push({
            id: get("id") || `csv-${i}-${Date.now()}`,
            type,
            title: get("title") || "未命名账单",
            amount: Math.max(0, amount),
            currency: get("currency") || DEFAULT_CURRENCY,
            category: get("category") || (type === "income" ? "收入" : "日常"),
            account: get("account") || "默认账户",
            date,
            cycle,
            status,
            note: get("note"),
        });
    }
    return entries;
}

function escapeCSVField(val: string | number): string {
    const str = String(val ?? "");
    if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

export function serializeCSV(entries: LedgerEntry[]): string {
    const header = CSV_HEADERS.join(",");
    const rows = entries.map((e) =>
        CSV_HEADERS.map((key) => escapeCSVField(e[key] ?? "")).join(","),
    );
    return `\uFEFF${[header, ...rows].join("\n")}`;
}

export function downloadCSV(entries: LedgerEntry[], filename = `arrava-ledger-${todayISO()}.csv`) {
    const blob = new Blob([serializeCSV(entries)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

export function loadLocalEntries(): LedgerEntry[] | null {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : null;
    } catch {
        return null;
    }
}

export function saveLocalEntries(entries: LedgerEntry[]) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
        // 忽略隐私模式或配额限制
    }
}

export function loadBudget(): number {
    try {
        const raw = localStorage.getItem(BUDGET_KEY);
        const num = raw ? Number.parseFloat(raw) : Number.NaN;
        return !Number.isNaN(num) && num > 0 ? num : DEFAULT_BUDGET;
    } catch {
        return DEFAULT_BUDGET;
    }
}

export function saveBudget(amount: number) {
    try {
        localStorage.setItem(BUDGET_KEY, String(amount));
    } catch {
        // 忽略存储异常
    }
}

export async function fetchRemoteCSV(url = DEFAULT_CSV_URL): Promise<LedgerEntry[]> {
    const res = await fetch(`${url}?t=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    return parseCSV(text);
}
