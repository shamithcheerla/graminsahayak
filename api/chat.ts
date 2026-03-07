import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") return res.status(200).end();
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey || apiKey === "your_nvidia_api_key_here") {
        return res.status(500).json({ error: "NVIDIA_API_KEY is not configured in environment variables" });
    }

    const { messages, systemInstruction } = req.body;

    const nvidiaMessages: { role: string; content: string }[] = [];
    if (systemInstruction) nvidiaMessages.push({ role: "system", content: systemInstruction });
    nvidiaMessages.push(...messages);

    const payload = {
        model: "qwen/qwen3.5-397b-a17b",
        messages: nvidiaMessages,
        max_tokens: 16384,
        temperature: 0.6,
        top_p: 0.95,
        top_k: 20,
        presence_penalty: 0,
        repetition_penalty: 1,
        stream: true,
        chat_template_kwargs: { enable_thinking: true },
    };

    try {
        const nvidiaRes = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                Accept: "text/event-stream",
            },
            body: JSON.stringify(payload),
        });

        if (!nvidiaRes.ok) {
            const errText = await nvidiaRes.text();
            return res.status(nvidiaRes.status).json({ error: `NVIDIA API error: ${errText}` });
        }

        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");

        const reader = nvidiaRes.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed || !trimmed.startsWith("data:")) continue;
                const dataStr = trimmed.slice(5).trim();
                if (dataStr === "[DONE]") {
                    res.write("data: [DONE]\n\n");
                    continue;
                }
                try {
                    const parsed = JSON.parse(dataStr);
                    const delta = parsed.choices?.[0]?.delta?.content;
                    if (delta !== undefined && delta !== null) {
                        res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
                    }
                } catch (_) {
                    // skip unparseable lines
                }
            }
        }
        res.end();
    } catch (error: any) {
        if (!res.headersSent) {
            res.status(500).json({ error: error.message || "Internal server error" });
        } else {
            res.end();
        }
    }
}
