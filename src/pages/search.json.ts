import type { APIRoute } from "astro";
import { notesData } from "../data/rednotes";
import { plannerData, statusConfig, type PlannerTask } from "../data/planner";
import { getSortedPosts } from "../utils/content-utils";

export interface SearchDoc {
	kind: "post" | "plan" | "note" | "ledger";
	title: string;
	url: string;
	description: string;
	category: string;
	tags: string[];
	date: string;
	content: string;
	meta?: string; // 可选：计划状态或账单金额等附加信息
}

function stripMarkdown(md: string): string {
	return (md || "")
		.replace(/```[\s\S]*?```/g, " ")
		.replace(/`[^`]*`/g, " ")
		.replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/::pdf\{[^}]*\}/g, " ")
		.replace(/:::[a-zA-Z]+(\[[^\]]*\])?/g, " ")
		.replace(/\$\$[\s\S]*?\$\$/g, " ")
		.replace(/[#>*_~\-|]/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

export const GET: APIRoute = async () => {
	const items: SearchDoc[] = [];

	// 1. 博客文章
	const posts = await getSortedPosts();
	for (const post of posts) {
		const date =
			post.data.published instanceof Date
				? post.data.published.toISOString().slice(0, 10)
				: "";

		items.push({
			kind: "post",
			title: post.data.title,
			url: `/posts/${post.slug}/`,
			description: post.data.description || "",
			category: post.data.category || "文章",
			tags: Array.isArray(post.data.tags) ? post.data.tags : [],
			date,
			content: stripMarkdown(post.body || "").slice(0, 1500),
		});
	}

	// 2. 计划看板任务
	for (const track of plannerData.tracks) {
		for (const task of track.tasks) {
			const statusLabel = statusConfig[task.status]?.label || task.status;
			const checklistText = ((task as PlannerTask).checklist || [])
				.map((c) => c.text)
				.join(" ");
			items.push({
				kind: "plan",
				title: task.title,
				url: `/planner/?task=${encodeURIComponent(task.id)}`,
				description: task.description || task.meta || `${track.name} · ${statusLabel}`,
				category: track.name,
				tags: [statusLabel, track.category],
				date: task.startDate,
				meta: statusLabel,
				content: [task.meta, task.description, checklistText].filter(Boolean).join(" "),
			});
		}
	}

	// 3. 小红书图文笔记
	for (const note of notesData) {
		if (import.meta.env.PROD && note.draft) continue;
		items.push({
			kind: "note",
			title: note.title,
			url: `/notes/?note=${encodeURIComponent(note.id)}`,
			description: note.content.replace(/\n+/g, " ").slice(0, 90),
			category: note.category,
			tags: note.tags || [],
			date: note.date,
			meta: note.location || note.category,
			content: note.content.replace(/\n+/g, " "),
		});
	}

	return new Response(JSON.stringify(items), {
		headers: {
			"Content-Type": "application/json; charset=utf-8",
		},
	});
};
