// Checks for the AI helpers' rules. Run: node scripts/test-ai.ts
import assert from "node:assert/strict";

import { CHAT_LIMITS, cleanChat, parseAssist } from "../src/lib/ai.ts";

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

it("reads the model's JSON, with or without a code fence, and keeps plain text", () => {
    assert.deepEqual(parseAssist('```json\n{"reply":"Merhaba","meaning":"م","replyMeaning":"ر"}\n```'), { reply: "Merhaba", meaning: "م", replyMeaning: "ر" });
    assert.deepEqual(parseAssist("Merhaba"), { reply: "Merhaba" });
    assert.deepEqual(parseAssist("{broken"), { reply: "{broken" });
});

console.log(`${passed} passed`);
