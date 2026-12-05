// The owner's chat assistant. It only prepares text; you read it, then send it yourself.

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Alert, Box, Button, Chip, TextField, Typography } from "@mui/material";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";

import { ASSIST_LIMIT, CHAT_LIMITS, splitBlocks } from "../../lib/ai";
import type { ChatMessage } from "../../lib/ai";
import { assist } from "../../lib/discovery/client";

const STARTERS = [
    ["رد على عيادة", "ردت علي العيادة هيك:\n"],
    ["ترجم للتركي", "ترجم للتركي:\n"],
    ["متابعة لعيادة ما ردت", "اكتبلي رسالة متابعة قصيرة لعيادة ما ردت من 3 أيام"],
    ["جهزني لزيارة", "جهزني لزيارة عيادة: شو بحكي وشو بعرض؟"],
] as const;

function Copy({ text }: { text: string }) {
    const [done, setDone] = useState(false);
    const copy = () => navigator.clipboard.writeText(text).then(() => setDone(true), () => {});
    return (
        <Box sx={{ p: 1.5, borderRadius: "12px", border: "1px solid", borderColor: "divider", bgcolor: "background.default" }}>
            <Typography dir="auto" sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                {text}
            </Typography>
            <Button size="small" startIcon={<ContentCopyRoundedIcon />} onClick={copy} sx={{ mt: 0.5, gap: 0.5 }}>
                {done ? "انتسخ ✓" : "نسخ"}
            </Button>
        </Box>
    );
}

export default function AssistPanel({ demo }: { demo: boolean }) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [text, setText] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const list = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        list.current?.scrollTo({ top: list.current.scrollHeight });
    }, [messages, busy]);

    const send = async (event?: FormEvent) => {
        event?.preventDefault();
        const content = text.trim();
        if (!content || busy || demo) return;
        const next: ChatMessage[] = [...messages, { role: "user", content }];
        setMessages(next);
        setText("");
        setBusy(true);
        setError("");
        try {
            const { reply } = await assist(next.slice(-CHAT_LIMITS.turns));
            setMessages([...next, { role: "assistant", content: reply }]);
        } catch (e) {
            // give the text back so it can be sent again
            setMessages(messages);
            setText(content);
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <Box component="section" sx={{ p: 2.5, borderRadius: "18px", border: "1px solid", borderColor: "primary.main", bgcolor: "background.paper", display: "flex", flexDirection: "column", gap: 1.5 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography component="h3" sx={{ m: 0, flex: 1, fontSize: 17, fontWeight: 700 }}>
                    مساعدك
                </Typography>
                {messages.length > 0 && (
                    <Button size="small" disabled={busy} onClick={() => setMessages([])}>
                        محادثة جديدة
                    </Button>
                )}
            </Box>
            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
                احكي معه بالعربي: ردود، ترجمة، متابعة، تحضير زيارة. ما بيبعت شي لحدا. النص يُرسل إلى مزوّد الذكاء الاصطناعي، فلا تلصق أسماء مرضى أو معلومات صحية.
            </Typography>
            {(messages.length > 0 || busy) && (
                <Box ref={list} aria-live="polite" sx={{ maxHeight: 460, overflowY: "auto", display: "flex", flexDirection: "column", gap: 1.2 }}>
                    {messages.map((m, i) => (
                        <Box key={i} sx={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "90%", px: 1.5, py: 1, borderRadius: "14px", bgcolor: "action.hover", border: m.role === "user" ? "1px solid" : 0, borderColor: "primary.main", display: "flex", flexDirection: "column", gap: 1 }}>
                            {(m.role === "assistant" ? splitBlocks(m.content) : [{ copy: false, text: m.content }]).map((part, j) =>
                                part.copy ? (
                                    <Copy key={j} text={part.text} />
                                ) : (
                                    <Typography key={j} dir="auto" sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: 14, lineHeight: 1.8 }}>
                                        {part.text}
                                    </Typography>
                                ),
                            )}
                        </Box>
                    ))}
                    {busy && <Typography sx={{ fontSize: 13, color: "text.secondary" }}>لحظة…</Typography>}
                </Box>
            )}
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {STARTERS.map(([label, value]) => (
                    <Chip key={label} label={label} variant="outlined" onClick={() => setText(value)} />
                ))}
            </Box>
            <Box component="form" onSubmit={send} sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
                <TextField
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                            e.preventDefault();
                            void send();
                        }
                    }}
                    multiline
                    maxRows={8}
                    fullWidth
                    placeholder="اكتب هنا (Shift+Enter لسطر جديد)"
                    slotProps={{ htmlInput: { maxLength: ASSIST_LIMIT, dir: "auto", "aria-label": "رسالتك للمساعد" } }}
                />
                <Button type="submit" variant="contained" disabled={demo || busy || !text.trim()}>
                    إرسال
                </Button>
            </Box>
            {demo && <Alert severity="info">المساعد لا يعمل في الوضع التجريبي.</Alert>}
            {error && <Alert severity="error">{error}</Alert>}
        </Box>
    );
}
