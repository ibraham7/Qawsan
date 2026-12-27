// Checks for the AI-readiness audit and its report. Run: node scripts/test-aiready.ts
import assert from "node:assert/strict";

import { AI_CHECKS, AI_WEIGHT, auditAi, innerPages, robotsAllows } from "../src/lib/discovery/aiready.ts";
import { pageText } from "../src/lib/discovery/siteaudit.ts";
import { buildAiReport } from "../src/lib/prospects/aireport.ts";

let passed = 0;
const it = (name: string, fn: () => void) => {
    fn();
    passed++;
    console.log("ok -", name);
};
const run = (html: string | string[], robots: string | null = "") => auditAi({ pages: [html].flat().map((h) => ({ html: h, text: pageText(h) })), robots });
const filler = "Şehrin merkezinde uzun yıllardır güler yüzlü ekibimizle yanınızdayız. ".repeat(6);
const page = (body: string, head = "") => `<html><head>${head}</head><body><p>${filler}</p>${body}</body></html>`;
const ld = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;

it("the weights add up to 100", () => assert.equal(AI_CHECKS.reduce((n, k) => n + AI_WEIGHT[k], 0), 100));

it("a complete page passes everything", () => {
    const r = run(page(`<h2>Hizmetlerimiz</h2><p>Çalışma saatleri: 09:00 - 18:00. Fiyat: 750 TL</p><h2>Sıkça sorulan sorular</h2><p>Atatürk Caddesi No 5</p><a href="tel:+903421234567">Ara</a><a href="/randevu">Randevu</a>`, ld({ "@type": "LocalBusiness", name: "Örnek" })));
    assert.deepEqual(AI_CHECKS.filter((k) => r.checks[k] !== "ok"), []);
    assert.equal(r.score, 100);
});

it("a plain page loses exactly what it lacks", () => {
    const r = run(page(""));
    // only readable (30) and allowed (20)
    assert.equal(r.score, 50);
    assert.equal(r.checks.identity, "missing");
});

it("an app shell is unreadable: capped, and its details unknown, never missing", () => {
    const r = run(`<html><body><div id="root"></div></body></html>`);
    assert.equal(r.checks.readable, "missing");
    assert.equal(r.checks.services, "unknown");
    assert.ok(r.score <= 40);
    const full = run(`<html><head>${ld({ "@type": "Dentist", name: "A", telephone: "1", address: "x", openingHours: "x", priceRange: "x" })}</head><body><div id="root"></div></body></html>`);
    assert.equal(full.checks.identity, "ok");
    assert.equal(full.score, 40);
});

it("inner pages fill in what the home page leaves out", () => {
    assert.equal(run(page("")).checks.hours, "missing");
    const r = run([page(""), page("ساعات العمل من 9:00 حتى 18:00")]);
    assert.equal(r.checks.hours, "ok");
    assert.equal(r.pages, 2);
});

it("structured data: nested graphs count, page-only types and broken JSON do not", () => {
    assert.equal(run(page("", ld({ "@graph": [{ "@type": "WebSite", name: "x" }, { "@type": ["Dentist", "Organization"], name: "x" }] }))).checks.identity, "ok");
    assert.equal(run(page("", ld({ "@type": "WebSite", name: "x" }))).checks.identity, "missing");
    assert.equal(run(page("", ld({ "@type": "FAQPage" }))).checks.faq, "ok");
    assert.equal(run(page("", `<script type="application/ld+json">{oops</script>`)).checks.identity, "missing");
});

it("look-alikes are not evidence", () => {
    // a Facebook link is not "book", a year is not a price, a stylesheet is not an order link
    const r = run(page(`<a href="https://facebook.com/x">f</a><link href="/border-order.css"><p>2026</p>`));
    assert.equal(r.checks.action, "missing");
    assert.equal(r.checks.prices, "missing");
    assert.equal(r.checks.contact, "missing");
});

it("robots.txt: specific group beats *, longest rule wins, partial blocks are fine", () => {
    assert.equal(robotsAllows("", "OAI-SearchBot"), true);
    assert.equal(robotsAllows("User-agent: *\nDisallow: /", "OAI-SearchBot"), false);
    assert.equal(robotsAllows("User-agent: *\nDisallow:", "OAI-SearchBot"), true);
    assert.equal(robotsAllows("User-agent: *\nDisallow: /admin", "OAI-SearchBot"), true);
    assert.equal(robotsAllows("User-agent: *\nDisallow: /\n\nUser-agent: oai-searchbot\nAllow: /", "OAI-SearchBot"), true);
    assert.equal(robotsAllows("User-agent: GPTBot\nUser-agent: OAI-SearchBot\nDisallow: / # no", "OAI-SearchBot"), false);
    assert.equal(robotsAllows("User-agent: *\nDisallow: /\nAllow: /", "Googlebot"), true);
    assert.equal(robotsAllows("User-agent: *\r\nCrawl-delay: 5\r\nDisallow: /*\r\n", "Googlebot"), false);
});

it("blocking only training crawlers is not a problem; blocking search ones is named", () => {
    assert.equal(run(page(""), "User-agent: GPTBot\nDisallow: /").checks.allowed, "ok");
    const r = run(page(""), "User-agent: PerplexityBot\nDisallow: /");
    assert.deepEqual(r.blocked, ["Perplexity"]);
    assert.equal(r.checks.allowed, "missing");
    assert.ok(run(page(""), "User-agent: *\nDisallow: /").score <= 40);
});

it("noindex blocks; max-image-preview:none does not", () => {
    assert.equal(run(page("", `<meta name="robots" content="noindex, follow">`)).checks.allowed, "missing");
    assert.equal(run(page("", `<meta content="nofollow,none" name="robots">`)).checks.allowed, "missing");
    assert.equal(run(page("", `<meta name="robots" content="index, max-image-preview:none">`)).checks.allowed, "ok");
});

it("a robots.txt that could not be fetched is left out of the score", () => {
    const r = run(page(""), null);
    assert.equal(r.checks.allowed, "unknown");
    assert.equal(r.score, 38); // 30 of 80
});

it("inner pages: one of each kind, contact first, encoded addresses understood", () => {
    const o = "https://a.example";
    assert.deepEqual(innerPages([`${o}/blog`, `${o}/hizmetler/a`, `${o}/hizmetler/b`, `${o}/hakkimizda`, `${o}/iletisim`]), [`${o}/iletisim`, `${o}/hizmetler/a`, `${o}/hakkimizda`]);
    const ar = `${o}/${encodeURIComponent("اتصل-بنا")}`;
    assert.deepEqual(innerPages([ar, `${o}/x`]), [ar]);
});

it("the report: nothing before a check, fixes by importance, no unknowns stated as faults", () => {
    const at = "2026-12-27T10:00:00Z";
    assert.equal(buildAiReport({ site_ai: null, site_checked_at: at }, "ar"), null);
    // before the database column exists the field is simply absent
    assert.equal(buildAiReport({ site_checked_at: at }, "ar"), null);
    const shell = buildAiReport({ site_ai: run(`<div id="root"></div>`), site_checked_at: at }, "tr")!;
    assert.deepEqual(shell.fixes.map((f) => f.code), ["readable"]);
    assert.equal(shell.unknown.length, 8);
    assert.equal(shell.dir, "ltr");
    const blocked = buildAiReport({ site_ai: run(page(""), "User-agent: OAI-SearchBot\nDisallow: /"), site_checked_at: at }, "ar")!;
    assert.equal(blocked.fixes[0].code, "allowed");
    assert.match(blocked.fixes[0].why, /ChatGPT/);
});

it("each language stays in its own script, and the report promises no recommendation", () => {
    const at = "2026-12-27T10:00:00Z";
    for (const html of [page(""), `<div id="root"></div>`]) {
        const tr = buildAiReport({ site_ai: run(html, "User-agent: *\nDisallow: /"), site_checked_at: at }, "tr")!;
        assert.doesNotMatch(JSON.stringify({ ...tr, t: Object.values(tr.t).map((v) => (typeof v === "function" ? (v as (x: string) => string)("X") : v)) }), /[\u0600-\u06ff]/);
        assert.match(tr.t.footer, /garanti etmez/);
        const ar = buildAiReport({ site_ai: run(html), site_checked_at: at }, "ar")!;
        assert.match(ar.t.footer, /ولا يضمن/);
    }
});

console.log(`\n${passed} passed`);
