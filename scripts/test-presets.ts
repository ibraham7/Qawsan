// Checks for the ready-made search batches ("expanded fetch"). Run: node scripts/test-presets.ts
import assert from "node:assert/strict";

import { PRESETS, PRESET_MAX, REQUESTS_PER_SEARCH, planBatch, presetRequests, runBatch } from "../src/lib/discovery/presets.ts";
import { textQuery, validateInput } from "../src/lib/discovery/places.ts";
import type { Outcome } from "../src/lib/discovery/multicity.ts";

let passed = 0;
const it = async (name: string, fn: () => void | Promise<void>) => {
    await fn();
    passed++;
    console.log("ok -", name);
};

const outcome = (n: number): Outcome => ({ searchId: "s" + n, query: "q" + n, requests: 3, found: 10, inserted: 4, updated: 1, warning: "", used: 3 * n, limit: 100 });

await it("every preset search is valid input for the real search and builds a sensible query", () => {
    for (const p of PRESETS) {
        for (const x of p.searches) {
            const v = validateInput({ type: x.type, keywords: x.keywords, country: x.country, city: x.city, language: x.language, minRating: null, max: PRESET_MAX });
            assert.equal(typeof v, "object", `${p.id}: ${x.label}`);
            assert.ok(textQuery(v as never).includes(x.city.split(",")[0]), x.label);
        }
    }
});

await it("the Gaziantep preset has the ten searches in Turkish and Arabic", () => {
    const g = PRESETS.find((p) => p.id === "gaziantep");
    assert.ok(g);
    assert.equal(g.searches.length, 10);
    assert.equal(g.searches.filter((x) => x.language === "tr").length, 7);
    assert.equal(g.searches.filter((x) => x.language === "ar").length, 3);
    assert.ok(g.searches.every((x) => x.country === "Türkiye" && x.city.includes("Gaziantep")));
    assert.equal(presetRequests(g), 10 * REQUESTS_PER_SEARCH);
});

await it("presets have unique ids and no repeated search", () => {
    assert.equal(new Set(PRESETS.map((p) => p.id)).size, PRESETS.length);
    for (const p of PRESETS) {
        const keys = p.searches.map((x) => [x.type, x.city, x.language].join("|"));
        assert.equal(new Set(keys).size, keys.length, p.id);
    }
});

await it("planBatch only starts a search when its full cost is still available", () => {
    const g = PRESETS[0].searches;
    assert.equal(REQUESTS_PER_SEARCH, 3);
    const all = planBatch(g, 100);
    assert.equal(all.runnable.length, 10);
    assert.equal(all.skipped.length, 0);
    assert.equal(all.requests, 30);
    const some = planBatch(g, 14);
    assert.equal(some.runnable.length, 4);
    assert.equal(some.requests, 12);
    assert.deepEqual(some.skipped.map((x) => x.label), g.slice(4).map((x) => x.label));
    assert.equal(planBatch(g, 2).runnable.length, 0);
    assert.equal(planBatch(g, 0).runnable.length, 0);
    assert.equal(planBatch(g, null).runnable.length, 0);
    assert.equal(planBatch(g, null).skipped.length, 10);
});

await it("runBatch runs in order, reports progress, and keeps the results", async () => {
    const g = PRESETS[0].searches.slice(0, 3);
    const order: string[] = [];
    const seen: number[] = [];
    const r = await runBatch(g, async (x) => (order.push(x.label), outcome(order.length)), (done) => seen.push(done));
    assert.equal(r.failed, undefined);
    assert.equal(r.outcomes.length, 3);
    assert.deepEqual(order, g.map((x) => x.label));
    assert.deepEqual(seen, [0, 1, 2]);
});

await it("runBatch stops at the first failure and keeps the earlier results", async () => {
    const g = PRESETS[0].searches.slice(0, 5);
    let n = 0;
    const r = await runBatch(g, async () => {
        n++;
        if (n === 3) throw new Error("انتهى الرصيد");
        return outcome(n);
    });
    assert.equal(n, 3);
    assert.equal(r.outcomes.length, 2);
    assert.equal(r.failed?.label, g[2].label);
    assert.equal(r.failed?.message, "انتهى الرصيد");
});

console.log(`\n${passed} checks passed`);
