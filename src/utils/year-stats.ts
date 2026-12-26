import { execSync } from "node:child_process";
import { plannerData, statusConfig, type TaskStatus } from "../data/planner";
import { getSortedPosts, getTagList } from "./content-utils";

export interface CommitItem {
    hash: string;
    date: string; // YYYY-MM-DD
    subject: string;
}

export interface MonthlyMetric {
    label: string; // 1月 ~ 12月
    commits: number;
    posts: number;
}

export async function getYearReviewStats(targetYear = new Date().getFullYear()) {
    // 1. 读取博客文章数据
    const allPosts = await getSortedPosts();
    const tags = await getTagList();

    const yearPosts = allPosts.filter((p) => {
        const pub = p.data.published;
        return pub instanceof Date && pub.getFullYear() === targetYear;
    });

    const countWords = (text: string) => {
        const cleaned = text
            .replace(/```[\s\S]*?```/g, "")
            .replace(/[#*`>\-[\]()|_~]/g, "")
            .replace(/\s+/g, "");
        return cleaned.length;
    };

    let totalWords = 0;
    let yearWords = 0;
    let longestPost = { title: "暂无", words: 0, slug: "" };

    const monthlyPosts = Array.from({ length: 12 }, () => 0);

    for (const post of allPosts) {
        const w = countWords(post.body || "");
        totalWords += w;
        if (w > longestPost.words) {
            longestPost = {
                title: post.data.title,
                words: w,
                slug: `/posts/${post.slug}/`,
            };
        }
        if (post.data.published instanceof Date && post.data.published.getFullYear() === targetYear) {
            yearWords += w;
            monthlyPosts[post.data.published.getMonth()] += 1;
        }
    }

    const topTags = [...tags]
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    // 2. 读取 Git 一年内的提交记录
    const monthlyCommits = Array.from({ length: 12 }, () => 0);
    const commitDayCounts = new Map<string, number>();
    let totalCommitsYear = 0;
    let recentCommits: CommitItem[] = [];
    let gitAvailable = true;

    // 简单归类提交类型（feat / fix / style / docs / chore / other）
    const commitTypes = new Map<string, number>();

    try {
        const since = `${targetYear}-01-01`;
        const until = `${targetYear}-12-31 23:59:59`;
        const raw = execSync(
            `git log --since="${since}" --until="${until}" --pretty=format:"%h|%ad|%s" --date=short`,
            { encoding: "utf-8", stdio: ["ignore", "pipe", "ignore"] },
        ).trim();

        if (raw) {
            const lines = raw.split("\n").filter(Boolean);
            totalCommitsYear = lines.length;

            for (const line of lines) {
                const [hash, date, ...rest] = line.split("|");
                const subject = rest.join("|").trim();
                if (!date) continue;

                const monthIdx = Number(date.slice(5, 7)) - 1;
                if (monthIdx >= 0 && monthIdx < 12) monthlyCommits[monthIdx] += 1;

                commitDayCounts.set(date, (commitDayCounts.get(date) || 0) + 1);

                const typeMatch = subject.match(/^(feat|fix|docs|style|refactor|perf|chore|test)(\(.+\))?:/i);
                const typeKey = typeMatch ? typeMatch[1].toLowerCase() : "other";
                commitTypes.set(typeKey, (commitTypes.get(typeKey) || 0) + 1);

                if (recentCommits.length < 6) {
                    recentCommits.push({ hash, date, subject });
                }
            }
        }
    } catch {
        gitAvailable = false;
    }

    // 计算年度最活跃天数与连续提交天数
    const activeDays = commitDayCounts.size;
    const sortedDays = [...commitDayCounts.keys()].sort();
    let longestStreak = 0;
    let currentStreak = 0;
    let prevTime: number | null = null;

    for (const dayStr of sortedDays) {
        const t = new Date(`${dayStr}T00:00:00`).getTime();
        if (prevTime !== null && Math.round((t - prevTime) / 86400000) === 1) {
            currentStreak += 1;
        } else {
            currentStreak = 1;
        }
        if (currentStreak > longestStreak) longestStreak = currentStreak;
        prevTime = t;
    }

    const monthly: MonthlyMetric[] = Array.from({ length: 12 }, (_, i) => ({
        label: `${i + 1}月`,
        commits: monthlyCommits[i],
        posts: monthlyPosts[i],
    }));

    const peakCommitMonth = monthly.reduce(
        (best, cur) => (cur.commits > best.commits ? cur : best),
        monthly[0],
    );

    // 3. 统计 planner 计划完成度
    const allTasks = plannerData.tracks.flatMap((t) =>
        t.tasks.map((task) => ({ ...task, trackName: t.name })),
    );
    const totalPlans = allTasks.length;
    const donePlans = allTasks.filter((t) => t.status === "done").length;
    const planRate = totalPlans > 0 ? Math.round((donePlans / totalPlans) * 100) : 0;
    const totalPlanHours = allTasks.reduce((sum, t) => sum + (t.hours || 0), 0);
    const donePlanHours = allTasks
        .filter((t) => t.status === "done")
        .reduce((sum, t) => sum + (t.hours || 0), 0);

    const statusBreakdown = (Object.keys(statusConfig) as TaskStatus[]).map((key) => {
        const count = allTasks.filter((t) => t.status === key).length;
        return {
            key,
            label: statusConfig[key].label,
            color: statusConfig[key].color,
            count,
            percent: totalPlans > 0 ? Math.round((count / totalPlans) * 100) : 0,
        };
    });

    const trackBreakdown = plannerData.tracks.map((track) => {
        const total = track.tasks.length;
        const done = track.tasks.filter((t) => t.status === "done").length;
        return {
            name: track.name,
            subtitle: track.subtitle,
            total,
            done,
            percent: total > 0 ? Math.round((done / total) * 100) : 0,
        };
    });

    // 生成年度热力图数组（近 52 周 × 7 天）
    const endDay = new Date(`${targetYear}-12-31T00:00:00`);
    const startDay = new Date(endDay);
    startDay.setDate(startDay.getDate() - 363);
    const heatmap: { date: string; count: number; level: number }[] = [];
    for (let i = 0; i < 364; i++) {
        const d = new Date(startDay);
        d.setDate(startDay.getDate() + i);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
        const c = commitDayCounts.get(key) || 0;
        const level = c === 0 ? 0 : c === 1 ? 1 : c <= 3 ? 2 : c <= 5 ? 3 : 4;
        heatmap.push({ date: key, count: c, level });
    }

    const typeSummary = [...commitTypes.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([type, count]) => ({ type, count }));

    return {
        year: targetYear,
        generatedAt: new Date().toISOString().slice(0, 10),
        gitAvailable,
        commits: {
            total: totalCommitsYear,
            activeDays,
            longestStreak,
            peakMonth: peakCommitMonth.commits > 0 ? peakCommitMonth.label : "暂无",
            recent: recentCommits,
            types: typeSummary,
            heatmap,
        },
        posts: {
            totalAll: allPosts.length,
            totalYear: yearPosts.length,
            totalWords,
            yearWords,
            avgWords: yearPosts.length > 0 ? Math.round(yearWords / yearPosts.length) : 0,
            tagCount: tags.length,
            topTags,
            longestPost,
        },
        plans: {
            total: totalPlans,
            done: donePlans,
            rate: planRate,
            totalHours: totalPlanHours,
            doneHours: donePlanHours,
            statusBreakdown,
            trackBreakdown,
        },
        monthly,
    };
}