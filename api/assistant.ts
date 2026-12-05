/**
 * /api/assistant  (public): the visitor chat.
 *   GET   -> { ok, enabled }   so the site shows the button only when a key is set
 *   POST  { messages }         -> { ok, reply }
 * Conversations are not stored here; they are sent to the model provider to be answered.
 */
import { VISITOR_PROMPT, cleanChat } from "../src/lib/ai.js";
import { aiConfigured, complete } from "./_lib/ai.js";
import { HttpError, body, handle } from "./_lib/server.js";

const ALLOWED_ORIGINS = ["https://qawsan.website", "https://www.qawsan.website", "https://qawsan.vercel.app"];

// Best-effort limits: memory is per serverless instance, so they slow abuse but are not absolute.
const WINDOW_MS = 60 * 60 * 1000;
const PER_IP = 20;
const PER_INSTANCE = 200;
const hits = new Map<string, number[]>();
let all: number[] = [];

function limited(ip: string): boolean {
    const now = Date.now();
    const fresh = (list: number[]) => list.filter((t) => now - t < WINDOW_MS);
    const mine = fresh(hits.get(ip) ?? []);
    all = fresh(all);
    if (mine.length >= PER_IP || all.length >= PER_INSTANCE) return true;
    if (hits.size > 5000) hits.clear();
    hits.set(ip, [...mine, now]);
    all.push(now);
    return false;
}

export default handle(async (req, res) => {
    if (req.method === "GET") return res.status(200).json({ ok: true, enabled: aiConfigured() });
    if (req.method !== "POST") {
        res.setHeader("Allow", "GET, POST");
        return res.status(405).json({ ok: false, error: "method" });
    }
    const origin = String(req.headers.origin ?? "");
    if (!ALLOWED_ORIGINS.includes(origin) && !/^http:\/\/localhost(:\d+)?$/.test(origin)) throw new HttpError(403, "origin");
    const ip = String(req.headers["x-forwarded-for"] ?? "").split(",")[0].trim() || "unknown";
    if (limited(ip)) throw new HttpError(429, "rate");
    const messages = cleanChat((body(req) as { messages?: unknown } | null)?.messages);
    if (!messages) throw new HttpError(400, "invalid");
    res.status(200).json({ ok: true, reply: await complete(VISITOR_PROMPT, messages) });
});
