/**
 * POST /api/prospects/assist  (admins only)   body: { messages }
 * The owner's chat assistant. Nothing is sent to anyone and the conversation is not stored here.
 * Env AI_ADMIN_NOTES (optional): private facts such as prices, kept out of the public code.
 */
import { ASSIST_LIMIT, adminSystem, cleanChat } from "../../src/lib/ai.js";
import { complete } from "../_lib/ai.js";
import { HttpError, body, handle, requireAdmin } from "../_lib/server.js";

export default handle(async (req, res) => {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ ok: false, error: "method" });
    }
    await requireAdmin(req);
    const messages = cleanChat((body(req) as { messages?: unknown } | null)?.messages, ASSIST_LIMIT);
    if (!messages) throw new HttpError(400, "اكتب رسالتك أولًا.");
    res.status(200).json({ ok: true, reply: await complete(adminSystem(process.env.AI_ADMIN_NOTES), messages) });
});
