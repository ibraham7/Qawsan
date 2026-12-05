// The outreach helper: paste what a clinic wrote to get its meaning and a suggested Turkish answer, or
// translate your own text. It only prepares text; you read it, then send it yourself.

import { useState } from "react";
import { Alert, Box, Button, TextField, Typography } from "@mui/material";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";

import { ASSIST_LIMIT } from "../../lib/ai";
import type { AssistResult, AssistTask } from "../../lib/ai";
import { assist } from "../../lib/discovery/client";

export default function AssistPanel({ demo }: { demo: boolean }) {
    const [text, setText] = useState("");
    const [result, setResult] = useState<AssistResult | null>(null);
    const [busy, setBusy] = useState<AssistTask | "">("");
    const [error, setError] = useState("");
    const [copied, setCopied] = useState(false);

    const run = async (task: AssistTask) => {
        setBusy(task);
        setError("");
        setResult(null);
        setCopied(false);
        try {
            setResult(await assist(task, text));
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy("");
        }
    };

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(result!.reply);
            setCopied(true);
        } catch {
            setError("تعذر النسخ. حدد النص وانسخه يدويًا.");
        }
    };

    const off = demo || !!busy || !text.trim();

    return (
        <Box component="section" sx={{ p: 2.5, borderRadius: "18px", border: "1px solid", borderColor: "primary.main", bgcolor: "background.paper", display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Typography component="h3" sx={{ m: 0, fontSize: 17, fontWeight: 700 }}>
                المساعد: ترجمة واقتراح رد
            </Typography>
            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                الصق رسالة العيادة، أو اكتب ما تريد قوله. النص يُرسل إلى مزوّد الذكاء الاصطناعي، فلا تلصق أسماء مرضى أو معلومات صحية. راجع الجواب قبل إرساله.
            </Typography>
            <TextField
                value={text}
                onChange={(e) => setText(e.target.value)}
                multiline
                minRows={2}
                fullWidth
                slotProps={{ htmlInput: { maxLength: ASSIST_LIMIT, dir: "auto", "aria-label": "النص" } }}
            />
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Button variant="contained" disabled={off} onClick={() => run("reply")}>
                    {busy === "reply" ? "لحظة…" : "اقترح ردًا"}
                </Button>
                <Button variant="outlined" disabled={off} onClick={() => run("translate")}>
                    {busy === "translate" ? "لحظة…" : "ترجم"}
                </Button>
            </Box>
            {demo && <Alert severity="info">المساعد لا يعمل في الوضع التجريبي.</Alert>}
            {error && <Alert severity="error">{error}</Alert>}
            {result && (
                <Box aria-live="polite" sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                    {result.meaning && <Typography sx={{ fontSize: 14 }}>معنى رسالتهم: {result.meaning}</Typography>}
                    <Typography dir="auto" sx={{ p: 1.5, borderRadius: "12px", bgcolor: "action.hover", whiteSpace: "pre-wrap" }}>
                        {result.reply}
                    </Typography>
                    {result.replyMeaning && <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{result.replyMeaning}</Typography>}
                    <Box>
                        <Button size="small" startIcon={<ContentCopyRoundedIcon />} onClick={copy}>
                            {copied ? "انتسخ ✓" : "نسخ"}
                        </Button>
                    </Box>
                </Box>
            )}
        </Box>
    );
}
