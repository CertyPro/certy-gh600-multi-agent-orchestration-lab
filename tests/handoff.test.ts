import { test } from "node:test";
import assert from "node:assert";

import {
  canHandoff,
  assertHandoff,
  isTerminal,
  HandoffError,
} from "../src/orchestrator/handoffManager.js";

test("allows the legal pipeline handoffs", () => {
  assert.equal(canHandoff("triage", "plan"), true);
  assert.equal(canHandoff("plan", "code"), true);
  assert.equal(canHandoff("code", "review"), true);
  assert.equal(canHandoff("review", "release"), true);
});

test("allows review to send work back to coding", () => {
  assert.equal(canHandoff("review", "code"), true);
});

test("rejects an illegal handoff", () => {
  assert.equal(canHandoff("triage", "release"), false);
  assert.equal(canHandoff("plan", "review"), false);
  assert.throws(() => assertHandoff("triage", "release"), HandoffError);
});

test("release is terminal", () => {
  assert.equal(isTerminal("release"), true);
  assert.equal(canHandoff("release", "triage"), false);
});
