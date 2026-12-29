// The public site must say the same thing everywhere: services, project form, clinics page,
// assistant knowledge and, after a build, the structured data and llms.txt.
// Run: node scripts/test-site.ts
import assert from "node:assert/strict";
import fs from "node:fs";

import { CLINICS } from "../src/i18n/clinics.ts";
import { DEAL_KEYS, SERVICE_KEYS, SITE } from "../src/i18n/site.ts";
import { VISITOR_PROMPT } from "../src/lib/ai.ts";
import { DEAL_TYPES, PROJECT_TYPES } from "../src/lib/startProject.ts";

let n = 0;
const it = (name: string, fn: () => void) => {
    fn();
    n++;
    console.log("ok", name);
};

/** the structure of an object without its texts, so the languages can be compared */
const shape = (v: unknown): unknown =>
    Array.isArray(v) ? v.map(shape) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort().map(([k, x]) => [k, shape(x)])) : typeof v;
const texts = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(texts) : []);

it("has the same parts in every language, none of them empty", () => {
    for (const copy of [SITE, CLINICS]) {
        assert.deepEqual(shape(copy.en), shape(copy.ar));
        assert.deepEqual(shape(copy.tr), shape(copy.ar));
        for (const t of texts(copy)) assert.ok(t.trim());
    }
});

it("offers in the form exactly the services the site lists", () => {
    assert.deepEqual(PROJECT_TYPES.map((p) => p.value), [...SERVICE_KEYS, "other"]);
    assert.deepEqual(DEAL_TYPES.map((d) => d.value), [...DEAL_KEYS, "unsure"]);
});

it("teaches the assistant every service, both deals and every order step's outcome", () => {
    const prompt = VISITOR_PROMPT.toLowerCase();
    for (const key of SERVICE_KEYS) assert.ok(prompt.includes(SITE.en.services.list[key].name.toLowerCase()), `the assistant does not know "${key}"`);
    for (const key of DEAL_KEYS) assert.ok(prompt.includes(SITE.en.deals.list[key].name.toLowerCase()), `the assistant does not know "${key}"`);
    assert.match(VISITOR_PROMPT, /Never promise that any of them will mention/);
    assert.match(VISITOR_PROMPT, /do not currently offer it to clinics inside Türkiye/);
});

it("has no price, city or payment provider in the public copy", () => {
    const banned = /[$€₺]|\b(USD|TRY|TL|EUR)\b|دولار|ليرة|Gaziantep|عنتاب|Antep|iyzico|stripe|paytr/i;
    for (const t of [...texts(SITE), ...texts(CLINICS), VISITOR_PROMPT]) assert.ok(!banned.test(t), t.match(banned)?.[0]);
    for (const t of texts([SITE.ar.deals, SITE.en.deals, SITE.tr.deals])) assert.doesNotMatch(t, /[0-9٠-٩]/);
});

it("keeps the notice about clinics inside Türkiye", () => {
    for (const [locale, country] of [["ar", "تركيا"], ["en", "Türkiye"], ["tr", "Türkiye"]] as const) assert.ok(texts(CLINICS[locale]).some((t) => t.includes(country)));
});

if (fs.existsSync("dist/llms.txt")) {
    it("publishes the same services in the structured data and llms.txt", () => {
        const llms = fs.readFileSync("dist/llms.txt", "utf8");
        for (const key of SERVICE_KEYS) assert.ok(llms.includes(SITE.en.services.list[key].name));
        for (const [locale, file] of [["ar", "dist/index.html"], ["en", "dist/en/index.html"], ["tr", "dist/tr/index.html"]] as const) {
            const html = fs.readFileSync(file, "utf8");
            const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as unknown);
            const all = JSON.stringify(blocks);
            for (const key of SERVICE_KEYS) assert.ok(all.includes(JSON.stringify(SITE[locale].services.list[key].name).slice(1, -1)), `${file}: ${key}`);
            for (const { q } of SITE[locale].faq.items) assert.ok(all.includes(q) && html.split(q).length > 2, `${file}: "${q}" has to be visible too`);
            assert.doesNotMatch(all, /openingHours|"address"|"price|aggregateRating/);
        }
        assert.match(fs.readFileSync("dist/404.html", "utf8"), /noindex/);
        assert.ok(!fs.readFileSync("dist/sitemap.xml", "utf8").includes("404"));
    });
} else console.log("skip the built files (run npm run build first)");

console.log(`${n} site checks passed`);
