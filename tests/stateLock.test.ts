import { test } from "node:test";
import assert from "node:assert";

import { StateLock, LockError } from "../src/orchestrator/stateLock.js";
import { SharedState } from "../src/shared/sharedState.js";

test("prevents two agents editing the same resource", () => {
  const lock = new StateLock();
  assert.equal(lock.acquire("src/file.ts", "coding"), true);
  // A second, different agent cannot acquire the held resource.
  assert.equal(lock.acquire("src/file.ts", "review"), false);
  assert.equal(lock.ownerOf("src/file.ts"), "coding");
});

test("the same owner can re-acquire its own lock", () => {
  const lock = new StateLock();
  lock.acquire("res", "a");
  assert.equal(lock.acquire("res", "a"), true);
});

test("acquireOrThrow throws when held by another owner", () => {
  const lock = new StateLock();
  lock.acquire("res", "a");
  assert.throws(() => lock.acquireOrThrow("res", "b"), LockError);
});

test("release frees the resource for the next owner", () => {
  const lock = new StateLock();
  lock.acquire("res", "a");
  assert.equal(lock.release("res", "b"), false, "non-owner cannot release");
  assert.equal(lock.release("res", "a"), true);
  assert.equal(lock.acquire("res", "b"), true);
});

test("shared state write requires holding the lock", () => {
  const state = new SharedState();
  // Writing without holding the lock is rejected.
  assert.throws(() => state.set("k", 1, "a"), LockError);

  state.lock.acquire("k", "a");
  state.set("k", 1, "a");
  assert.equal(state.get<number>("k"), 1);

  // A different agent that does not hold the lock still cannot write.
  assert.throws(() => state.set("k", 2, "b"), LockError);
});

test("setLocked performs an isolated guarded write", () => {
  const state = new SharedState();
  state.setLocked("k", "v", "a");
  assert.equal(state.get<string>("k"), "v");
  // Lock was released after the write.
  assert.equal(state.lock.isLocked("k"), false);
});
