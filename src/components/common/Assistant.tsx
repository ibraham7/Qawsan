// The visitor chat. The button appears only when the server says a model key is set.

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Box, Button, Chip, IconButton, TextField, Typography } from "@mui/material";
import ChatRoundedIcon from "@mui/icons-material/ChatRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

import { useI18n } from "../../i18n";
import { CHAT_LIMITS, splitLinks } from "../../lib/ai";
import type { ChatMessage } from "../../lib/ai";

const COPY = {
    ar: {
        chips: ["بدي موقع لشغلي", "شو بيعمل نظام العيادات؟", "كيف بتشتغلوا؟"], open: "اسأل المساعد", close: "إغلاق", title: "مساعد قوسان", hello: "أهلًا، اسألني عن خدماتنا أو عن نظام العيادات.",
        notice: "مساعد آلي وقد يخطئ. رسائلك تُرسل إلى مزوّد ذكاء اصطناعي، فلا تكتب معلومات شخصية أو صحية.",
        placeholder: "اكتب سؤالك", send: "إرسال", wait: "لحظة…", error: "تعذر الرد الآن. يمكنك مراسلتنا من نموذج المشروع.", form: "نموذج المشروع",
    },
    en: {
        chips: ["I need a website", "What does the clinic system do?", "How do you work?"], open: "Ask the assistant", close: "Close", title: "Qawsan assistant", hello: "Hello, ask me about our services or the clinic system.",
        notice: "An automated assistant that can be wrong. Messages go to an AI provider, so do not write personal or health details.",
        placeholder: "Your question", send: "Send", wait: "One moment…", error: "I can't answer right now. You can reach us through the project form.", form: "Project form",
    },
    tr: {
        chips: ["Web sitesi istiyorum", "Klinik sistemi ne yapar?", "Nasıl çalışıyorsunuz?"], open: "Asistana sorun", close: "Kapat", title: "Qawsan asistanı", hello: "Merhaba, hizmetlerimizi veya klinik sistemini sorabilirsiniz.",
        notice: "Otomatik bir asistandır ve yanılabilir. Mesajlarınız bir yapay zekâ sağlayıcısına gönderilir; kişisel veya sağlık bilgisi yazmayın.",
        placeholder: "Sorunuzu yazın", send: "Gönder", wait: "Bir saniye…", error: "Şu an yanıt veremiyorum. Proje formundan bize ulaşabilirsiniz.", form: "Proje formu",
    },
};

export default function Assistant() {
    const { locale, to } = useI18n();
    const c = COPY[locale];
    const [enabled, setEnabled] = useState(false);
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [text, setText] = useState("");
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);
    const end = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        let live = true;
        fetch("/api/assistant")
            .then((r) => r.json() as Promise<{ enabled?: boolean }>)
            .then((d) => live && setEnabled(d.enabled === true))
            .catch(() => {});
        return () => {
            live = false;
        };
    }, []);

    useEffect(() => {
        end.current?.scrollIntoView({ block: "nearest" });
    }, [messages, busy, failed]);

    const send = async (event: FormEvent | null, value = text) => {
        event?.preventDefault();
        const content = value.trim();
        if (!content || busy) return;
        const next: ChatMessage[] = [...messages, { role: "user", content }];
        setMessages(next);
        setText("");
        setBusy(true);
        setFailed(false);
        try {
            const r = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(-CHAT_LIMITS.turns) }) });
            const d = (await r.json()) as { ok?: boolean; reply?: string };
            if (!r.ok || !d.ok || !d.reply) throw new Error("no reply");
            setMessages([...next, { role: "assistant", content: d.reply }]);
        } catch {
            setFailed(true);
        } finally {
            setBusy(false);
        }
    };

    if (!enabled) return null;

    const bubble = { px: 1.5, py: 1, borderRadius: "14px", whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: 14, lineHeight: 1.7, maxWidth: "88%" } as const;

    return (
        <Box data-clarity-mask="true" sx={{ position: "fixed", bottom: 16, insetInlineEnd: 16, zIndex: 1200 }}>
            {!open ? (
                <Button variant="contained" startIcon={<ChatRoundedIcon />} onClick={() => setOpen(true)} sx={{ borderRadius: 999, minHeight: 48, px: 2.5, fontWeight: 700, color: "#04110C", gap: 0.5 }}>
                    {c.open}
                </Button>
            ) : (
                <Box role="dialog" aria-label={c.title} sx={{ width: "min(360px, calc(100vw - 32px))", height: "min(500px, calc(100vh - 100px))", display: "flex", flexDirection: "column", borderRadius: "20px", border: "1px solid", borderColor: "divider", bgcolor: "background.paper", boxShadow: 8, overflow: "hidden" }}>
                    <Box sx={{ display: "flex", alignItems: "center", px: 2, py: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                        <Typography sx={{ flex: 1, fontWeight: 700 }}>{c.title}</Typography>
                        <IconButton aria-label={c.close} onClick={() => setOpen(false)}>
                            <CloseRoundedIcon />
                        </IconButton>
                    </Box>
                    <Box aria-live="polite" sx={{ flex: 1, overflowY: "auto", p: 1.5, display: "flex", flexDirection: "column", gap: 1 }}>
                        <Typography sx={{ ...bubble, alignSelf: "flex-start", bgcolor: "action.hover" }}>{c.hello}</Typography>
                        {messages.map((m, i) => (
                            <Typography key={i} dir="auto" sx={{ ...bubble, alignSelf: m.role === "user" ? "flex-end" : "flex-start", bgcolor: m.role === "user" ? "primary.main" : "action.hover", color: m.role === "user" ? "#04110C" : "text.primary" }}>
                                {splitLinks(m.content).map((part, j) =>
                                    part.link ? (
                                        <a key={j} href={part.text} dir="ltr" style={{ color: "inherit", textDecoration: "underline" }}>
                                            {part.text}
                                        </a>
                                    ) : (
                                        part.text
                                    ),
                                )}
                            </Typography>
                        ))}
                        {!messages.length && (
                            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.8 }}>
                                {c.chips.map((chip) => (
                                    <Chip key={chip} label={chip} variant="outlined" onClick={() => void send(null, chip)} />
                                ))}
                            </Box>
                        )}
                        {busy && <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{c.wait}</Typography>}
                        {failed && (
                            <Typography sx={{ fontSize: 13, color: "error.main" }}>
                                {c.error} <a href={to("/start-project")} style={{ color: "inherit" }}>{c.form}</a>
                            </Typography>
                        )}
                        <div ref={end} />
                    </Box>
                    <Box component="form" onSubmit={send} sx={{ p: 1.5, borderTop: "1px solid", borderColor: "divider" }}>
                        <Box sx={{ display: "flex", gap: 1 }}>
                            <TextField size="small" fullWidth value={text} onChange={(e) => setText(e.target.value)} placeholder={c.placeholder} slotProps={{ htmlInput: { maxLength: CHAT_LIMITS.message, "aria-label": c.placeholder, dir: "auto" } }} />
                            <Button type="submit" variant="contained" disabled={busy || !text.trim()} sx={{ color: "#04110C", fontWeight: 700 }}>
                                {c.send}
                            </Button>
                        </Box>
                        <Typography sx={{ mt: 0.8, fontSize: 11, color: "text.secondary", lineHeight: 1.6 }}>{c.notice}</Typography>
                    </Box>
                </Box>
            )}
        </Box>
    );
}
