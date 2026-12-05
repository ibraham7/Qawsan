// "شغل اليوم": today's first messages and follow-ups, the outcome of each conversation, and ready
// answers. The page only opens WhatsApp with the text filled in; the person presses send, then records it.

import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Box, Button, LinearProgress, TextField, Typography } from "@mui/material";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";

import { waLink } from "../../lib/prospects/campaigns";
import type { Recipient } from "../../lib/prospects/campaigns";
import type { Backend } from "../../lib/prospects/data";
import {
    DEFAULT_FIRST_TR,
    DEFAULT_FOLLOWUP_TR,
    NEW_LIMIT,
    REPLIES_TR,
    TOTAL_LIMIT,
    firstMessage,
    planToday,
} from "../../lib/prospects/today";
import type { CompanyRow } from "../../lib/prospects/types";
import AssistPanel from "./AssistPanel";

const KEY = "qawsan-today-first";

const card = { p: 2.5, borderRadius: "18px", border: "1px solid", borderColor: "divider", bgcolor: "background.paper", display: "flex", flexDirection: "column", gap: 1.5 } as const;
const title = { m: 0, fontSize: 17, fontWeight: 700 } as const;
const muted = { fontSize: 13, color: "text.secondary" } as const;

function savedTemplate() {
    try {
        return localStorage.getItem(KEY) || DEFAULT_FIRST_TR;
    } catch {
        return DEFAULT_FIRST_TR;
    }
}

const openChat = (phone: string, text: string) => window.open(waLink(phone, text), "_blank", "noopener,noreferrer");

interface Data {
    companies: CompanyRow[];
    recipients: Recipient[];
    blocked: Set<string>;
    interested: number;
}

export default function TodayTab({ backend, onStatusChanged }: { backend: Backend; onStatusChanged: () => void }) {
    const [data, setData] = useState<Data | null>(null);
    const [template, setTemplate] = useState(savedTemplate);
    const [showTemplate, setShowTemplate] = useState(false);
    // texts edited by hand, per clinic
    const [edited, setEdited] = useState<Record<string, string>>({});
    // chats opened and waiting for "sent"
    const [opened, setOpened] = useState<Set<string>>(new Set());
    const [skipped, setSkipped] = useState<Set<string>>(new Set());
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [copied, setCopied] = useState("");

    const load = useCallback(
        () =>
            Promise.all([
                backend.approvedCompanies(),
                backend.todayRecords(),
                backend.suppressions(),
                backend.search("companies", { status: { inc: ["interested"], exc: [] } }, 0, 1, "newest"),
            ]).then(
                ([companies, recipients, s, interested]) => setData({ companies, recipients, blocked: new Set(s.map((x) => x.value.toLowerCase())), interested: interested.count }),
                (e: Error) => setError(e.message)
            ),
        [backend]
    );
    useEffect(() => {
        load();
    }, [load]);

    const plan = useMemo(() => data && planToday(data.companies, data.recipients, data.blocked, new Date(), skipped), [data, skipped]);

    /** record something, then reload; one at a time so a double click cannot record twice */
    const record = async (fn: () => Promise<void>) => {
        setBusy(true);
        setError("");
        try {
            await fn();
            await load();
            onStatusChanged();
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };

    const open = (id: string, phone: string, text: string) => {
        openChat(phone, text);
        setOpened((s) => new Set(s).add(id));
    };

    const changeTemplate = (v: string) => {
        setTemplate(v);
        try {
            localStorage.setItem(KEY, v);
        } catch {
            /* storage unavailable: the text just is not remembered */
        }
    };

    const copy = async (id: string, text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(id);
        } catch {
            setError("تعذر النسخ. حدد النص وانسخه يدويًا.");
        }
    };

    if (!plan || !data) return error ? <Alert severity="error">{error}</Alert> : <LinearProgress />;

    const textFor = (c: CompanyRow) => edited[c.id] ?? firstMessage(template, c);

    return (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {error && <Alert severity="error">{error}</Alert>}

            <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" } }}>
                {[
                    ["رسائل اليوم", `${plan.newToday + plan.followedToday} / ${TOTAL_LIMIT}`],
                    ["أُرسلت من هنا", String(plan.totalSent)],
                    ["ردّوا", String(plan.totalReplied)],
                    ["مهتمون", String(data.interested)],
                ].map(([label, value]) => (
                    <Box key={label} sx={{ ...card, gap: 0.5, p: 2 }}>
                        <Typography sx={muted}>{label}</Typography>
                        <Typography sx={{ fontSize: 24, fontWeight: 700 }} dir="ltr">
                            {value}
                        </Typography>
                    </Box>
                ))}
            </Box>

            <AssistPanel demo={backend.demo} />

            {plan.followUps.length > 0 && (
                <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    <Typography component="h3" sx={title}>
                        متابعات مستحقة <bdi>({plan.followUps.length})</bdi>
                    </Typography>
                    {plan.followUps.map(({ recipient: r, company: c, daysAgo }) => (
                        <Box key={r.id} sx={card}>
                            <Typography sx={{ fontWeight: 700 }}>
                                <bdi>{c.name}</bdi> <span style={{ fontWeight: 400, opacity: 0.7 }}>· راسلتها قبل {daysAgo} أيام</span>
                            </Typography>
                            <Typography dir="ltr" sx={{ fontSize: 14, p: 1.5, borderRadius: "12px", bgcolor: "action.hover" }}>
                                {DEFAULT_FOLLOWUP_TR}
                            </Typography>
                            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                                <Button variant="contained" startIcon={<WhatsAppIcon />} onClick={() => open(r.id, r.phone, DEFAULT_FOLLOWUP_TR)}>
                                    فتح واتساب
                                </Button>
                                <Button variant="contained" color="success" disabled={busy || !opened.has(r.id)} onClick={() => record(() => backend.markFollowUp(r, "sent"))}>
                                    بعتت ✓
                                </Button>
                                <Button disabled={busy} onClick={() => record(() => backend.markFollowUp(r, "skipped"))}>
                                    لن أتابعها
                                </Button>
                            </Box>
                        </Box>
                    ))}
                </Box>
            )}

            <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                    <Typography component="h3" sx={{ ...title, flex: 1 }}>
                        رسائل جديدة <bdi>({plan.queue.length})</bdi>
                    </Typography>
                    <Typography sx={muted}>
                        بانتظار أول رسالة: <bdi>{plan.waiting}</bdi> · الحد {NEW_LIMIT} جديدة باليوم
                    </Typography>
                    <Button size="small" onClick={() => setShowTemplate((v) => !v)}>
                        {showTemplate ? "إخفاء نص الرسالة" : "تعديل نص الرسالة"}
                    </Button>
                </Box>

                {showTemplate && (
                    <Box sx={card}>
                        <TextField
                            label="نص أول رسالة (تركي)"
                            value={template}
                            onChange={(e) => changeTemplate(e.target.value)}
                            multiline
                            minRows={4}
                            slotProps={{ htmlInput: { dir: "ltr" } }}
                            helperText="{puan} جملة التقييم (تظهر للتقييم العالي فقط)، {name} اسم العيادة. سطر الإيقاف يُضاف تلقائيًا."
                        />
                        <Box>
                            <Button size="small" onClick={() => changeTemplate(DEFAULT_FIRST_TR)}>
                                رجوع للنص الأصلي
                            </Button>
                        </Box>
                    </Box>
                )}

                {plan.queue.length === 0 && (
                    <Alert severity={plan.waiting ? "success" : "info"}>
                        {plan.waiting ? "خلصت رسائل اليوم. أكمل غدًا، فالتوزيع على أيام يحمي رقمك." : "لا توجد عيادات «معتمدة للتواصل» برقم واتساب بانتظار رسالة."}
                    </Alert>
                )}

                {plan.queue.map(({ company: c, phone }) => (
                    <Box key={c.id} sx={card}>
                        <Typography sx={{ fontWeight: 700 }}>
                            <bdi>{c.name}</bdi>{" "}
                            <span style={{ fontWeight: 400, opacity: 0.7 }}>
                                {c.rating !== null && <bdi>· {c.rating} ({c.rating_count ?? 0})</bdi>} <bdi dir="ltr">+{phone}</bdi>
                            </span>
                        </Typography>
                        <TextField
                            value={textFor(c)}
                            onChange={(e) => setEdited((m) => ({ ...m, [c.id]: e.target.value }))}
                            multiline
                            fullWidth
                            slotProps={{ htmlInput: { dir: "ltr", "aria-label": `رسالة ${c.name}` } }}
                        />
                        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                            <Button variant="contained" startIcon={<WhatsAppIcon />} onClick={() => open(c.id, phone, textFor(c))}>
                                فتح واتساب
                            </Button>
                            <Button variant="contained" color="success" disabled={busy || !opened.has(c.id)} onClick={() => record(() => backend.logSend(c, phone, textFor(c)))}>
                                بعتت ✓
                            </Button>
                            <Button disabled={busy} onClick={() => record(() => backend.setStatus([c.id], "contacted"))}>
                                راسلتها من قبل
                            </Button>
                            <Button disabled={busy} onClick={() => setSkipped((s) => new Set(s).add(c.id))}>
                                مو اليوم
                            </Button>
                        </Box>
                    </Box>
                ))}
            </Box>

            {plan.open.length > 0 && (
                <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                    <Typography component="h3" sx={title}>
                        شو صار معهم؟ <bdi>({plan.open.length})</bdi>
                    </Typography>
                    {plan.open.map(({ recipient: r, company: c }) => (
                        <Box key={r.id} sx={{ ...card, flexDirection: "row", flexWrap: "wrap", alignItems: "center", p: 1.5 }}>
                            <Typography sx={{ flex: 1, minWidth: 200, fontWeight: 600 }}>
                                <bdi>{c.name}</bdi> {c.status === "replied" && <span style={{ fontWeight: 400, opacity: 0.7 }}>· ردّوا</span>}
                            </Typography>
                            {c.status === "contacted" && (
                                <Button size="small" disabled={busy} onClick={() => record(() => backend.markRecipient(r, "replied"))}>
                                    ردّوا
                                </Button>
                            )}
                            {(
                                [
                                    ["مهتم", "interested"],
                                    ["غير مهتم", "not_interested"],
                                ] as const
                            ).map(([label, status]) => (
                                <Button
                                    key={status}
                                    size="small"
                                    disabled={busy}
                                    onClick={() =>
                                        record(async () => {
                                            await backend.markRecipient(r, "replied");
                                            await backend.setStatus([c.id], status);
                                        })
                                    }
                                >
                                    {label}
                                </Button>
                            ))}
                            <Button size="small" color="error" disabled={busy} onClick={() => record(() => backend.markRecipient(r, "stopped"))}>
                                طلبوا الإيقاف
                            </Button>
                        </Box>
                    ))}
                </Box>
            )}

            <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
                <Typography component="h3" sx={title}>
                    ردود جاهزة
                </Typography>
                <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" } }}>
                    {REPLIES_TR.map((reply) => (
                        <Box key={reply.title} sx={card}>
                            <Typography sx={{ fontWeight: 700 }}>{reply.title}</Typography>
                            <Typography dir="ltr" sx={{ fontSize: 14, whiteSpace: "pre-wrap" }}>
                                {reply.text}
                            </Typography>
                            <Typography sx={muted}>{reply.meaning}</Typography>
                            <Box>
                                <Button size="small" startIcon={<ContentCopyRoundedIcon />} onClick={() => copy(reply.title, reply.text)}>
                                    {copied === reply.title ? "انتسخ ✓" : "نسخ"}
                                </Button>
                            </Box>
                        </Box>
                    ))}
                </Box>
            </Box>
        </Box>
    );
}
