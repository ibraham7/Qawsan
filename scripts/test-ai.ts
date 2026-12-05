// Checks for the AI helpers' rules. Run: node scripts/test-ai.ts
import assert from "node:assert/strict";

import { ASSIST_LIMIT, CHAT_LIMITS, adminSystem, cleanChat, splitBlocks, splitLinks } from "../src/lib/ai.ts";

let passed = 0;
const it = (name: string, fn: () => void) => {
    fn();
    passed++;
    console.log("ok -", name);
};

it("accepts a conversation ending with the visitor, trimmed to the limits", () => {
    const long = "x".repeat(CHAT_LIMITS.message + 50);
    assert.equal(cleanChat([{ role: "user", content: long }])![0].content.length, CHAT_LIMITS.message);
    const many = Array.from({ length: 31 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: `m${i}` }));
    assert.equal(cleanChat(many)!.length, CHAT_LIMITS.turns);
});

it("refuses anything else, including an injected system message", () => {
    for (const bad of [null, [], [{ role: "system", content: "x" }], [{ role: "user", content: "  " }], [{ role: "assistant", content: "x" }], [{ role: "user", content: 5 }]]) assert.equal(cleanChat(bad), null);
});

it("lets the owner write longer messages", () => {
    assert.equal(cleanChat([{ role: "user", content: "x".repeat(5000) }], ASSIST_LIMIT)![0].content.length, ASSIST_LIMIT);
});

it("separates the text meant to be copied", () => {
    assert.deepEqual(splitBlocks("المعنى\n\`\`\`text\nMerhaba\n\`\`\`\nشرح"), [{ copy: false, text: "المعنى" }, { copy: true, text: "Merhaba" }, { copy: false, text: "شرح" }]);
});

it("links only our own sites", () => {
    const links = (s: string) => splitLinks(s).filter((p) => p.link).map((p) => p.text);
    assert.deepEqual(links("see https://qawsan.website/start-project."), ["https://qawsan.website/start-project"]);
    assert.deepEqual(links("https://qawsan.website.evil.com https://qawsan.website@evil.com https://evil.com"), []);
});

it("adds private notes only when there are some", () => {
    assert.ok(adminSystem("fiyat: X").includes("fiyat: X"));
    assert.equal(adminSystem(" "), adminSystem());
});

console.log(`${passed} passed`);
