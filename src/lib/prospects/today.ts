// "شغل اليوم": which clinics to message today, which ones to follow up, and the Turkish texts.
// Pure rules (no network). Nothing is sent from here: the person presses send in WhatsApp.
//
// Safety rules:
//   - at most NEW_LIMIT first messages and TOTAL_LIMIT messages (first + follow-up) a day;
//   - one follow-up per clinic, and only while it is still "contacted" (no answer);
//   - nobody on the do-not-contact list, and one message per number.

import { eligibility, phoneDigits } from "./campaigns.ts";
import type { Recipient } from "./campaigns.ts";
import { DEFAULT_FOLLOWUP_DAYS, dueFollowUps } from "./followups.ts";
import { dayStart } from "./sending.ts";
import type { CompanyRow } from "./types.ts";

export const NEW_LIMIT = 5;
export const TOTAL_LIMIT = 8;
/** the campaign that keeps the record of messages sent from this screen */
export const TODAY_CAMPAIGN = "شغل اليوم (تركي)";
export const TIME_ZONE = "Europe/Istanbul";
export const STOP_LINE_TR = "İlgilenmiyorsanız yazmanız yeterli, tekrar rahatsız etmem.";

export const DEFAULT_FIRST_TR =
    "Merhaba, iyi günler 😊 Ben İbrahim Ajanji, Qawsan Studio'dan. {puan}Diş klinikleri için bir sistemimiz var: randevular, hasta dosyaları ve ödemeler tek ekranda. Deneme sürümümüz hazır, isterseniz linkini gönderebilirim. Ben de Gaziantep'teyim, dilerseniz uğrayıp gösterebilirim.";
export const DEFAULT_FOLLOWUP_TR =
    "Merhaba, tekrar iyi günler 😊 Önceki mesajımla ilgili kısaca yazayım: isterseniz deneme linkini gönderebilirim, 2 dakikada göz atabilirsiniz.";

/** a sentence about the Google rating, only when it is high enough to be a compliment */
export function ratingSentence(c: Pick<CompanyRow, "rating" | "rating_count">): string {
    if (c.rating === null || c.rating_count === null || c.rating < 4.5 || c.rating_count < 10) return "";
    return `Google'da ${c.rating_count} yorumla ${c.rating.toFixed(1).replace(".", ",")} puanınızı gördüm, tebrikler. `;
}

/** {puan} = the rating sentence (or nothing), {name} = the clinic; the stop line is always added to a first message */
export function firstMessage(template: string, c: Pick<CompanyRow, "name" | "rating" | "rating_count">): string {
    const body = template.replace(/\{puan\}/g, ratingSentence(c)).replace(/\{name\}/g, c.name.trim()).trim();
    return `${body}\n\n${STOP_LINE_TR}`;
}

export interface TodayItem {
    company: CompanyRow;
    phone: string;
}

export interface FollowItem {
    recipient: Recipient;
    company: CompanyRow;
    daysAgo: number;
}

export interface Today {
    /** first messages still to send today, best first */
    queue: TodayItem[];
    /** approved clinics waiting for a first message, including today's */
    waiting: number;
    followUps: FollowItem[];
    /** clinics messaged from here that have not been given an outcome yet */
    open: { recipient: Recipient; company: CompanyRow }[];
    newToday: number;
    followedToday: number;
    totalSent: number;
    totalReplied: number;
}

/**
 * @param companies approved, contacted, replied and unsubscribed clinics (archived ones left out)
 * @param recipients the record of this screen's messages
 */
export function planToday(companies: CompanyRow[], recipients: Recipient[], blocked: Set<string>, now: Date, skipped: Set<string> = new Set()): Today {
    const start = Date.parse(dayStart(now, TIME_ZONE));
    const since = (iso?: string | null) => !!iso && Date.parse(iso) >= start;
    const newToday = recipients.filter((r) => since(r.sent_at)).length;
    const followedToday = recipients.filter((r) => r.followup_status === "sent" && since(r.followup_at)).length;
    const room = Math.max(0, TOTAL_LIMIT - newToday - followedToday);

    const byId = new Map(companies.map((c) => [c.id, c]));
    const messaged = new Set(recipients.map((r) => r.phone));
    // a number already messaged, here or under another clinic's record, is not written to again
    for (const c of companies) if (c.status !== "approved") for (const p of [c.whatsapp, c.phone]) if (p) messaged.add(phoneDigits(p));

    const ready = eligibility(companies.filter((c) => c.status === "approved"), blocked)
        .eligible.filter((x) => !messaged.has(x.phone))
        .sort((a, b) => (b.company.lead_score ?? 0) - (a.company.lead_score ?? 0) || (b.company.rating_count ?? 0) - (a.company.rating_count ?? 0));

    // follow-ups come first in the daily total: they are older conversations
    const campaigns = [...new Set(recipients.map((r) => r.campaign_id))].map((id) => ({ id, name: TODAY_CAMPAIGN, channel: "whatsapp" as const, subject: "", stop_line: "", status: "done" as const }));
    const due = dueFollowUps(recipients, campaigns, { now, days: DEFAULT_FOLLOWUP_DAYS, blocked }).flatMap((f) => {
        const company = f.recipient.company_id ? byId.get(f.recipient.company_id) : undefined;
        return company?.status === "contacted" ? [{ recipient: f.recipient, company, daysAgo: f.daysAgo }] : [];
    });
    const followUps = due.slice(0, room);

    const queue = ready.filter((x) => !skipped.has(x.company.id)).slice(0, Math.max(0, Math.min(NEW_LIMIT - newToday, room - followUps.length)));

    const open = recipients.flatMap((recipient) => {
        const company = recipient.company_id ? byId.get(recipient.company_id) : undefined;
        return company && (company.status === "contacted" || company.status === "replied") ? [{ recipient, company }] : [];
    });

    return {
        queue,
        waiting: ready.length,
        followUps,
        open: open.sort((a, b) => Date.parse(b.recipient.sent_at ?? "") - Date.parse(a.recipient.sent_at ?? "")),
        newToday,
        followedToday,
        totalSent: recipients.filter((r) => r.sent_at).length,
        totalReplied: recipients.filter((r) => r.status === "replied" || r.status === "stopped").length,
    };
}

/** ready answers in Turkish, with the meaning in Arabic */
export const REPLIES_TR: { title: string; text: string; meaning: string }[] = [
    {
        title: "«شو الموضوع؟»",
        text: "Merhaba 😊 Diş klinikleri için bir sistemimiz var: randevular, hasta dosyaları ve ödemeler tek ekranda. İsterseniz deneme linkini gönderebilirim, 2 dakikada göz atabilirsiniz.",
        meaning: "عنا نظام لعيادات الأسنان للمواعيد والملفات والدفعات. إذا بتحبوا ببعت رابط التجربة.",
    },
    {
        title: "«ابعت الرابط»",
        text: "Tabii 😊 Buradan inceleyebilirsiniz: https://qawsan.website/tr/clinics\nSayfadaki «Kayıt olmadan deneyin» düğmesiyle sistemi hemen deneyebilirsiniz.",
        meaning: "تفضلوا الرابط، وبزر التجربة فيكم تجربوا النظام بدون تسجيل.",
    },
    {
        title: "«قديش السعر؟»",
        text: "Fiyat kliniğin ihtiyacına göre belirleniyor. Kliniğinizde kaç diş hekimi var? Ona göre net bilgi vereyim.",
        meaning: "السعر حسب حاجة العيادة. كم طبيب أسنان عندكم لأعطيكم جواب واضح؟",
    },
    {
        title: "«عنا نظام»",
        text: "Ne güzel, düzenli çalışmanıza sevindim 😊 Kullandığınız sistemde \"keşke şu da olsaydı\" dediğiniz bir şey var mı? Yoksa hiç sorun değil, kolay gelsin 🙏",
        meaning: "حلو. في شي بنظامكم بتتمنوا لو كان موجود؟ وإذا لا، ولا يهمكم.",
    },
    {
        title: "«مشغولين هلأ»",
        text: "Hiç sorun değil, size uygun bir zamanda yazın yeter. Kolay gelsin 🙏",
        meaning: "ولا يهمكم، راسلوني وقت ما يناسبكم.",
    },
    {
        title: "«لا، شكرًا»",
        text: "Vakit ayırdığınız için teşekkür ederim, rahatsız ettiysem kusura bakmayın. Kolay gelsin 🙏",
        meaning: "شكرًا على وقتكم، وعذرًا على الإزعاج.",
    },
];
