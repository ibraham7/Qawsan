// Checks for the "today's work" screen rules. Run: node scripts/test-today.ts
import assert from "node:assert/strict";

import type { Recipient } from "../src/lib/prospects/campaigns.ts";
import { DEFAULT_FIRST_TR, NEW_LIMIT, STOP_LINE_TR, TOTAL_LIMIT, firstMessage, planToday, ratingSentence } from "../src/lib/prospects/today.ts";
import type { CompanyRow } from "../src/lib/prospects/types.ts";

let passed = 0;
const it = (name: string, fn: () => void) => {
    fn();
    passed++;
    console.log("ok -", name);
};

const NOW = new Date("2026-12-10T12:00:00Z");
const ago = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();
const company = (id: number, over: Partial<CompanyRow> = {}) =>
    ({ id: `c${id}`, name: `Klinik ${id}`, status: "approved", phone: `+9055500000${String(id).padStart(2, "0")}`, phone_kind: "mobile", whatsapp: "", emails: [], lead_score: id, rating: 4.9, rating_count: 100, ...over }) as CompanyRow;
const sent = (id: number, daysAgo: number, over: Partial<Recipient> = {}): Recipient => ({
    id: `r${id}`, campaign_id: "t", company_id: `c${id}`, name: `Klinik ${id}`, phone: `9055500000${String(id).padStart(2, "0")}`, email: "", status: "sent", sent_at: ago(daysAgo), followup_status: "", followup_at: null, ...over,
});
const many = Array.from({ length: 20 }, (_, i) => company(i + 1));

it("offers five first messages, best first", () => {
    const t = planToday(many, [], new Set(), NOW);
    assert.equal(t.queue.length, NEW_LIMIT);
    assert.equal(t.queue[0].company.id, "c20");
    assert.equal(t.waiting, 20);
});

it("counts what was already sent today against the limit", () => {
    const companies = many.map((c, i) => (i < 3 ? { ...c, status: "contacted" } : c));
    const t = planToday(companies, [sent(1, 0), sent(2, 0), sent(3, 0)], new Set(), NOW);
    assert.equal(t.newToday, 3);
    assert.equal(t.queue.length, 2);
});

it("follow-ups are due after three days and share the daily total", () => {
    const companies = many.map((c, i) => (i < 6 ? { ...c, status: "contacted" } : c));
    const records = [1, 2, 3, 4, 5, 6].map((i) => sent(i, 4));
    const t = planToday(companies, records, new Set(), NOW);
    assert.equal(t.followUps.length, 6);
    assert.equal(t.queue.length, TOTAL_LIMIT - 6);
    assert.equal(planToday(companies, [sent(1, 1)], new Set(), NOW).followUps.length, 0);
});

it("never follows up twice, nor a clinic that answered, was ruled out or blocked", () => {
    const companies = [company(1, { status: "contacted" }), company(2, { status: "replied" }), company(3, { status: "contacted" }), company(4, { status: "contacted" })];
    const records = [sent(1, 5, { followup_status: "sent", followup_at: ago(1) }), sent(2, 5, { status: "replied" }), sent(3, 5), sent(9, 5)];
    const t = planToday(companies, records, new Set(["905550000003"]), NOW);
    assert.equal(t.followUps.length, 0);
});

it("leaves out blocked, landline, already messaged and skipped clinics", () => {
    const companies = [company(1), company(2, { phone_kind: "landline" }), company(3), company(4), company(5, { phone: "+905550000006" }), company(6, { status: "contacted" })];
    const t = planToday(companies, [sent(3, 1)], new Set(["905550000001"]), NOW, new Set(["c4"]));
    assert.deepEqual(t.queue.map((x) => x.company.id), []);
    assert.equal(t.waiting, 1); // only the skipped one is still waiting
});

it("the first message names a good rating only, and always ends with the stop line", () => {
    assert.match(ratingSentence({ rating: 4.9, rating_count: 344 }), /344 yorumla 4,9/);
    assert.equal(ratingSentence({ rating: 4.1, rating_count: 300 }), "");
    assert.equal(ratingSentence({ rating: 5, rating_count: 3 }), "");
    assert.equal(ratingSentence({ rating: null, rating_count: null }), "");
    const text = firstMessage(DEFAULT_FIRST_TR, { name: "X", rating: null, rating_count: null });
    assert.ok(text.endsWith(STOP_LINE_TR));
    assert.ok(!text.includes("{"));
});

console.log(`${passed} passed`);
