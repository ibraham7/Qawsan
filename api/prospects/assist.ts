/**
 * POST /api/prospects/assist  (admins only)   body: { task: "reply" | "translate", text }
 * Translates a message, or reads a clinic's message and suggests an answer. Nothing is sent to anyone.
 */
import { ASSIST_LIMIT, ASSIST_PROMPT, parseAssist } from "../../src/lib/ai.js";
import type { AssistTask } from "../../src/lib/ai.js";
import { complete } from "../_lib/ai.js";
import { HttpError, body, handle, requireAdmin } from "../_lib/server.js";

export default handle(async (req, res) => {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ ok: false, error: "method" });
    }
    await requireAdmin(req);
    const input = body(req) as { task?: string; text?: unknown } | null;
    const task: AssistTask | null = input?.task === "reply" || input?.task === "translate" ? input.task : null;
    const text = typeof input?.text === "string" ? input.text.trim() : "";
    if (!task || !text) throw new HttpError(400, "اكتب النص أولًا.");
    if (text.length > ASSIST_LIMIT) throw new HttpError(400, `النص طويل (الحد ${ASSIST_LIMIT} حرف).`);
    const answer = await complete(ASSIST_PROMPT[task], [{ role: "user", content: text }]);
    res.status(200).json({ ok: true, ...parseAssist(answer) });
});
