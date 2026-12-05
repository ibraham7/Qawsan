// One call to a language model through the OpenAI-compatible chat API, so the provider can be changed
// from Vercel without touching the code.
//
// Env (Vercel > Settings > Environment Variables, never in the client):
//   AI_API_KEY   required: the provider's key
//   AI_MODEL     required: the model id, as the provider lists it
//   AI_BASE_URL  optional: defaults to Google Gemini's OpenAI-compatible address

import { HttpError } from "./server.js";
import type { ChatMessage } from "../../src/lib/ai.js";

const DEFAULT_BASE = "https://generativelanguage.googleapis.com/v1beta/openai";

export const aiConfigured = () => !!(process.env.AI_API_KEY && process.env.AI_MODEL);

export async function complete(system: string, messages: ChatMessage[]): Promise<string> {
    if (!aiConfigured()) throw new HttpError(503, "المساعد غير مفعّل: أضف AI_API_KEY و AI_MODEL في Vercel.");
    const base = (process.env.AI_BASE_URL || DEFAULT_BASE).replace(/\/+$/, "");
    let r: Response;
    try {
        r = await fetch(`${base}/chat/completions`, {
            method: "POST",
            headers: { Authorization: `Bearer ${process.env.AI_API_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({ model: process.env.AI_MODEL, messages: [{ role: "system", content: system }, ...messages] }),
            signal: AbortSignal.timeout(25_000),
        });
    } catch {
        throw new HttpError(504, "لم يردّ المساعد في الوقت المناسب. حاول من جديد.");
    }
    if (!r.ok) {
        // the provider's body can echo the request: log the status only
        console.error("ai: provider answered", r.status);
        throw new HttpError(502, r.status === 429 ? "وصلنا لحد الاستخدام حاليًا. حاول لاحقًا." : `تعذر الوصول إلى المساعد (${r.status}).`);
    }
    const data = (await r.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new HttpError(502, "لم يرجع المساعد جوابًا.");
    return text;
}
