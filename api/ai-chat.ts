// Arrava/api/ai-chat.ts
// 复用 Vercel 环境变量：LLM_API_KEY / LLM_BASE_URL / LLM_MODEL / AI_ACCESS_PIN

interface ChatMsg {
	role: "user" | "assistant";
	content: string;
}

export default async function handler(req: any, res: any) {
	if (req.method !== "POST") {
		return res.status(405).json({ error: "仅支持 POST 请求" });
	}

	const apiKey = process.env.LLM_API_KEY;
	if (!apiKey) {
		return res.status(500).json({ error: "服务端未配置 LLM_API_KEY 环境变量" });
	}

	const requiredPin = process.env.AI_ACCESS_PIN;
	if (requiredPin && req.headers["x-ai-pin"] !== requiredPin) {
		return res.status(401).json({ error: "需要正确的访问口令才能使用 AI 对话" });
	}

	const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
	const title = String(body.title || "当前笔记").trim().slice(0, 120);
	const context = String(body.context || "").trim().slice(0, 8000);
	const rawMessages: ChatMsg[] = Array.isArray(body.messages) ? body.messages : [];

	const history = rawMessages
		.filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
		.slice(-8) // 只保留最近 8 轮，控制上下文长度
		.map((m) => ({
			role: m.role,
			content: m.content.trim().slice(0, 1500),
		}));

	if (history.length === 0 || history[history.length - 1].role !== "user") {
		return res.status(400).json({ error: "消息内容不能为空" });
	}

	const systemPrompt = `你是个人博客 Arrava 的阅读助手。请基于下面这篇笔记的内容回答用户问题，回答使用清晰简洁的 Markdown 格式（可以使用标题、列表、粗体、代码块等）。如果用户问的问题超出笔记范围，请先说明，再给出简洁补充。

【当前笔记标题】${title}
【当前笔记正文】
${context || "（暂无正文内容）"}`;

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
				max_tokens: 1024,
				temperature: 0.4,
				messages: [{ role: "system", content: systemPrompt }, ...history],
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
		const reply: string = data?.choices?.[0]?.message?.content || "";
		return res.status(200).json({ reply: reply.trim() || "模型没有返回有效内容。" });
	} catch (err: any) {
		return res.status(500).json({ error: err?.message || "服务端转发异常" });
	}
}
