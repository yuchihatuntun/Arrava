// Arrava/api/ai-search.ts
// 部署在 Vercel 后自动成为 /api/ai-search 接口（不要放进 src/pages/，以保持 Astro 纯静态构建）

interface Candidate {
	id: string;
	kind: string;
	title: string;
	date?: string;
	category?: string;
	snippet?: string;
}

const SYSTEM_PROMPT = `你是个人博客 Arrava 的检索助手。
只能根据用户提供的 candidates 候选列表回答问题，不要编造不存在的内容或链接。
请严格只输出一个 JSON 对象，不要包含 Markdown 代码块或任何多余文字：
{
  "answer": "不超过 80 字的简短总结与推荐理由",
  "picks": [
    { "id": "d0", "reason": "一句话说明为什么推荐这一条" }
  ]
}
最多推荐 4 条；如果没有相关内容，picks 返回空数组 []。`;

function extractJson(raw: string): { answer: string; picks: { id: string; reason: string }[] } | null {
	const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/i, "").trim();
	const start = cleaned.indexOf("{");
	const end = cleaned.lastIndexOf("}");
	if (start < 0 || end <= start) return null;
	try {
		const parsed = JSON.parse(cleaned.slice(start, end + 1));
		if (typeof parsed?.answer !== "string") return null;
		const picks = Array.isArray(parsed.picks)
			? parsed.picks
					.filter((p: any) => p && typeof p.id === "string")
					.slice(0, 4)
					.map((p: any) => ({
						id: String(p.id),
						reason: typeof p.reason === "string" ? p.reason.slice(0, 60) : "",
					}))
			: [];
		return { answer: parsed.answer.slice(0, 240), picks };
	} catch {
		return null;
	}
}

export default async function handler(req: any, res: any) {
	if (req.method !== "POST") {
		return res.status(405).json({ error: "仅支持 POST 请求" });
	}

	const apiKey = process.env.LLM_API_KEY;
	if (!apiKey) {
		return res.status(500).json({ error: "服务端未配置 LLM_API_KEY 环境变量" });
	}

	// 可选口令校验：如果在 Vercel 后台设置了 AI_ACCESS_PIN，则只有携带正确口令才能调用
	const requiredPin = process.env.AI_ACCESS_PIN;
	if (requiredPin && req.headers["x-ai-pin"] !== requiredPin) {
		return res.status(401).json({ error: "需要正确的访问口令才能使用 AI 模式" });
	}

	const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
	const query = String(body.query || "").trim().slice(0, 120);
	const rawCandidates: Candidate[] = Array.isArray(body.candidates) ? body.candidates : [];

	if (!query) {
		return res.status(400).json({ error: "搜索内容不能为空" });
	}

	// 限制只传前 6 条，控制 token 消耗
	const candidates = rawCandidates.slice(0, 6).map((c) => ({
		id: String(c.id || "").slice(0, 12),
		kind: String(c.kind || "").slice(0, 12),
		title: String(c.title || "").slice(0, 60),
		date: String(c.date || "").slice(0, 12),
		category: String(c.category || "").slice(0, 20),
		snippet: String(c.snippet || "").slice(0, 120),
	}));

	const baseURL = (process.env.LLM_BASE_URL || "https://tokenhub.tencentmaas.com/v1").replace(/\/+$/, "");
	const model = process.env.LLM_MODEL || "hy4-flash";

	try {
		const upstream = await fetch(`${baseURL}/chat/completions`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${apiKey}`,
			},
			body: JSON.stringify({
				model,
				max_tokens: 300,
				temperature: 0.3,
				messages: [
					{ role: "system", content: SYSTEM_PROMPT },
					{
						role: "user",
						content: JSON.stringify({ query, candidates }),
					},
				],
			}),
		});

		if (!upstream.ok) {
			const detail = await upstream.text().catch(() => "");
			return res.status(502).json({
				error: `模型接口调用失败（HTTP ${upstream.status}）`,
				detail: detail.slice(0, 200),
			});
		}

		const data = await upstream.json();
		const text: string = data?.choices?.[0]?.message?.content || "";
		const parsed = extractJson(text);

		if (parsed) {
			return res.status(200).json(parsed);
		}
		// 容错：模型未按 JSON 输出时，直接返回纯文本作为总结，由前端回退展示本地候选
		return res.status(200).json({
			answer: text.trim().slice(0, 240) || "未生成有效推荐，已为你列出最相关的本地结果。",
			picks: [],
			fallback: true,
		});
	} catch (err: any) {
		return res.status(500).json({ error: err?.message || "服务端转发异常" });
	}
}
