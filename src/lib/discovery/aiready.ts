// Can an AI assistant read this company's website and act on it? Pure string work on pages we already
// download: no network, no paid API. Search assistants mostly read the HTML the server sends, so the
// page is judged without running JavaScript. "missing" means "not found in the pages we read"; when
// the page itself cannot be read, the details are "unknown" and never reported as missing.
//
// No local imports here: the API functions load this file as compiled JavaScript, where a "./x.ts"
// import would not resolve.

export type AiCheck = "readable" | "allowed" | "identity" | "services" | "contact" | "action" | "hours" | "address" | "prices" | "faq";
export type AiStatus = "ok" | "missing" | "unknown";

export interface AiReady {
    /** 0-100 */
    score: number;
    checks: Record<AiCheck, AiStatus>;
    /** assistants whose search crawler robots.txt shuts out */
    blocked: string[];
    /** how many pages were read */
    pages: number;
}

export interface AiPage {
    html: string;
    /** pageText(html) */
    text: string;
}

export interface AiInput {
    /** the home page first, then any inner pages */
    pages: AiPage[];
    /** robots.txt: its text, "" when the site has none, null when it could not be fetched */
    robots: string | null;
}

export const AI_WEIGHT: Record<AiCheck, number> = {
    readable: 30,
    allowed: 20,
    identity: 15,
    services: 10,
    contact: 8,
    action: 5,
    hours: 4,
    address: 3,
    prices: 3,
    faq: 2,
};
export const AI_CHECKS = Object.keys(AI_WEIGHT) as AiCheck[];

/**
 * The crawlers that feed answers and search. Training crawlers (GPTBot, ClaudeBot, Google-Extended...)
 * are left out on purpose: shutting those out is a fair choice and does not hide the site from answers.
 */
export const SEARCH_BOTS: { agent: string; name: string }[] = [
    { agent: "OAI-SearchBot", name: "ChatGPT" },
    { agent: "Claude-SearchBot", name: "Claude" },
    { agent: "PerplexityBot", name: "Perplexity" },
    { agent: "Googlebot", name: "Google" },
    { agent: "Bingbot", name: "Bing / Copilot" },
];

/** may this crawler open the home page? The most specific group wins, then the longest rule. */
export function robotsAllows(robots: string, agent: string): boolean {
    const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
    let open = false;
    for (const line of robots.split(/\r?\n/)) {
        const m = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(line);
        if (!m) continue;
        const key = m[1].toLowerCase();
        const value = m[2].trim();
        if (key === "user-agent") {
            if (!open) groups.push({ agents: [], rules: [] });
            groups[groups.length - 1].agents.push(value.toLowerCase());
            open = true;
        } else {
            open = false;
            if (groups.length && value) groups[groups.length - 1].rules.push({ allow: key === "allow", path: value });
        }
    }
    const own = groups.filter((g) => g.agents.includes(agent.toLowerCase()));
    const rules = (own.length ? own : groups.filter((g) => g.agents.includes("*"))).flatMap((g) => g.rules);
    let best = { allow: true, length: -1 };
    for (const r of rules) {
        // only rules that reach "/" itself: "/", "/*", "*", "/$"
        if (!/^\/?\**\$?$/.test(r.path)) continue;
        if (r.path.length > best.length || (r.path.length === best.length && r.allow)) best = { allow: r.allow, length: r.path.length };
    }
    return best.allow;
}

interface Ld {
    types: Set<string>;
    keys: Set<string>;
}

/** every @type and every filled property in the page's JSON-LD, however deeply nested */
function structured(html: string, out: Ld) {
    const walk = (v: unknown) => {
        if (Array.isArray(v)) return v.forEach(walk);
        if (!v || typeof v !== "object") return;
        for (const [k, x] of Object.entries(v)) {
            if (k === "@type") (Array.isArray(x) ? x : [x]).forEach((t) => typeof t === "string" && out.types.add(t));
            else if (x !== "" && x !== null && !(Array.isArray(x) && !x.length)) out.keys.add(k);
            walk(x);
        }
    };
    for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
        try {
            walk(JSON.parse(m[1]));
        } catch {
            /* broken markup helps nobody: treated as absent */
        }
    }
}

// types that describe a page or a widget, not who the company is
const NOT_IDENTITY = /^(?:WebSite|WebPage|\w+Page|BreadcrumbList|ListItem|ItemList|ImageObject|VideoObject|SearchAction|\w+Action|EntryPoint|PropertyValueSpecification|Person|PostalAddress|GeoCoordinates|ContactPoint|OpeningHoursSpecification|Question|Answer|Offer|AggregateOffer|AggregateRating|Rating|Review|Article|BlogPosting|NewsArticle|Product|Service|Country|City|Place|SiteNavigationElement|WPHeader|WPFooter)$/;

const HOURS_WORD = /ساعات (?:العمل|الدوام)|أوقات (?:العمل|الدوام)|مواعيد (?:العمل|الدوام)|(?:opening|working|business|office) hours|çalışma saat|mesai saat|açılış saat/i;
const CLOCK = /\d{1,2}\s*[:.]\s*\d{2}|\d{1,2}\s*(?:am|pm|صباح|مساء|ص\b|م\b)/i;
const ADDRESS_WORD = /(?:^|[\s,،:])(?:العنوان|شارع|طريق|adres|street|avenue|road|cadde(?:si)?|cad\.|sokak|sokağı|sok\.|mah\.|mahallesi|bulvarı?|blv\.)(?=[\s,،:.]|$)/i;
const SERVICES_WORD = /خدمات|منتجات|علاجات|services|products|treatments|solutions|hizmet|ürün|tedavi/i;
const ACTION_WORD = /احجز|اطلب الآن|اطلب عرض|أضف إلى السلة|randevu al|teklif al|sipariş ver|sepete ekle|hemen al|book (?:now|online|an? )|order (?:now|online)|get a quote|add to cart/i;
const PRICE = /(?:[₺$€£﷼]|\b(?:TL|TRY|USD|EUR|SAR|AED)\b|ر\.س)\s*\d|\d[\d.,]*\s*(?:[₺$€£﷼]|(?:TL|TRY|USD|EUR|SAR|AED)\b|ريال|ليرة|دولار|درهم|ر\.س)/;
const FAQ_WORD = /الأسئلة (?:الشائعة|المتكررة)|أسئلة شائعة|frequently asked|\bfaqs?\b|sık(?:ça)? sorulan/i;
const PHONE = /(?:\+|\b00|\b0)\d[\d\s().-]{7,}\d/;
const EMAIL = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i;
const NOINDEX = /<meta\b(?=[^>]*name=["'](?:robots|googlebot)["'])(?=[^>]*content=["'](?:[^"']*[,\s])?(?:noindex|none)(?=["',\s]))[^>]*>/i;

export function auditAi({ pages, robots }: AiInput): AiReady {
    const home = pages[0] ?? { html: "", text: "" };
    const html = pages.map((p) => p.html).join("\n");
    const text = pages.map((p) => p.text).join(" ");
    const ld: Ld = { types: new Set(), keys: new Set() };
    pages.forEach((p) => structured(p.html, ld));
    const types = [...ld.types];

    const readable = home.text.length >= 200;
    const blocked = robots === null ? [] : SEARCH_BOTS.filter((b) => !robotsAllows(robots, b.agent)).map((b) => b.name);
    const noindex = NOINDEX.test(home.html);

    const found: Record<Exclude<AiCheck, "readable" | "allowed">, boolean> = {
        identity: ld.keys.has("name") && types.some((t) => !NOT_IDENTITY.test(t)),
        services: types.some((t) => /^(?:Service|Product|Offer|OfferCatalog|Menu|MenuItem|MedicalProcedure)$/.test(t)) || SERVICES_WORD.test(text),
        contact: ld.keys.has("telephone") || ld.keys.has("email") || /href=["']\s*(?:tel:|mailto:|whatsapp:|https?:\/\/(?:wa\.me|api\.whatsapp\.com|wa\.link))/i.test(html) || PHONE.test(text) || EMAIL.test(text),
        action:
            /<form\b/i.test(html) ||
            /<a\b[^>]*href=["'][^"']*(?:wa\.me|api\.whatsapp\.com|wa\.link|whatsapp:|(?<!face)book|appoint|randevu|reserv|rezerv|cart|checkout|sepet|siparis|order|quote|teklif|start-project|contact|iletisim|حجز|موعد)/i.test(html) ||
            ACTION_WORD.test(text),
        hours: ld.keys.has("openingHours") || ld.keys.has("openingHoursSpecification") || /\b(?:24\/7|7\/24)\b/.test(text) || (HOURS_WORD.test(text) && CLOCK.test(text)),
        address: ld.keys.has("address") || ADDRESS_WORD.test(text) || /google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/i.test(html),
        prices: ld.keys.has("price") || ld.keys.has("lowPrice") || ld.keys.has("priceRange") || PRICE.test(text),
        faq: ld.types.has("FAQPage") || FAQ_WORD.test(text),
    };

    const checks = {
        readable: readable ? "ok" : "missing",
        allowed: noindex || blocked.length ? "missing" : robots === null ? "unknown" : "ok",
    } as Record<AiCheck, AiStatus>;
    for (const [k, ok] of Object.entries(found)) checks[k as AiCheck] = ok ? "ok" : readable ? "missing" : "unknown";

    // a robots.txt we could not open says nothing about the site: leave it out of the sum
    const counted = AI_CHECKS.filter((k) => k !== "allowed" || checks.allowed !== "unknown");
    const total = counted.reduce((n, k) => n + AI_WEIGHT[k], 0);
    let score = Math.round((counted.reduce((n, k) => n + (checks[k] === "ok" ? AI_WEIGHT[k] : 0), 0) / total) * 100);
    // details do not help when the assistant cannot get in, or finds an empty page
    if (checks.readable === "missing" || noindex || blocked.length === SEARCH_BOTS.length) score = Math.min(score, 40);
    return { score, checks, blocked, pages: pages.length };
}

const INNER: RegExp[] = [
    /contact|iletisim|ileti%C5%9Fim|bize-ulas|اتصل|تواصل/i,
    /service|product|treatment|hizmet|tedavi|urun|خدم|منتج|علاج/i,
    /pric|fiyat|ucret|سعر|أسعار|faq|sss|sikca|أسئلة/i,
    /about|hakk|kurumsal|من-نحن|عن-/i,
];

/** of a site's own links, the few most likely to hold what the home page leaves out: one of each kind */
export function innerPages(hrefs: string[], max = 3): string[] {
    const links = hrefs.map((href) => {
        try {
            return { href, path: decodeURIComponent(new URL(href).pathname) };
        } catch {
            return { href, path: href };
        }
    });
    const out: string[] = [];
    for (const kind of INNER) {
        const hit = links.find((l) => kind.test(l.path) && !out.includes(l.href));
        if (hit) out.push(hit.href);
        if (out.length >= max) break;
    }
    return out;
}

export const aiLevel = (score: number): "weak" | "medium" | "good" => (score < 50 ? "weak" : score < 80 ? "medium" : "good");

/** Arabic labels for the workspace */
export const AI_LABEL: Record<AiCheck, string> = {
    readable: "نص الموقع مقروء بدون جافاسكربت",
    allowed: "مسموح لبرامج البحث الذكي بالدخول",
    identity: "تعريف منظم بالشركة (Schema)",
    services: "الخدمات أو المنتجات مذكورة",
    contact: "وسيلة تواصل واضحة",
    action: "طريقة طلب أو حجز",
    hours: "ساعات العمل",
    address: "العنوان",
    prices: "الأسعار",
    faq: "أسئلة شائعة",
};
