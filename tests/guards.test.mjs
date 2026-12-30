// The guards around "Ask about Ufedo", and the rule that keeps drafts off the live site.
import assert from "node:assert/strict";
import { test } from "node:test";
import { isComplete } from "../lib/customer-story.ts";
import { parseProfile } from "../lib/profile.ts";
import { clientIp, isSameOrigin } from "../lib/request.ts";

const request = (headers) => new Request("https://example.com/api/chat", { headers });

test("a draft facts file is not approved", () => {
  assert.equal(parseProfile("status: draft\n\nFact.").approved, false);
});

test("an approved facts file is approved", () => {
  assert.equal(parseProfile("status: approved\n\nFact.").approved, true);
});

test("an approved file with an unsure fact stays off", () => {
  assert.equal(parseProfile("status: approved\n\nFact. [UNSURE: check]").approved, false);
});

test("a file with no status line is not approved", () => {
  assert.equal(parseProfile("Fact.").approved, false);
});

test("comments and the status line never reach the model", () => {
  assert.equal(parseProfile("status: approved\n<!-- private\nnote -->\nFact.").facts, "Fact.");
});

test("a request from this site is accepted", () => {
  assert.equal(isSameOrigin(request({ origin: "https://example.com", host: "example.com" })), true);
});

test("a request from another site, or with no origin, is refused", () => {
  assert.equal(isSameOrigin(request({ origin: "https://evil.example", host: "example.com" })), false);
  assert.equal(isSameOrigin(request({ host: "example.com" })), false);
});

test("the visitor address is the first forwarded one", () => {
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" })), "1.2.3.4");
  assert.equal(clientIp(new Headers()), "unknown");
});

test("a customer story with a gap in it is not published", () => {
  assert.equal(isComplete([{ text: "Done." }, { text: "TODO(Ufedo): fill in" }]), false);
  assert.equal(isComplete([{ text: "Done." }]), true);
});
