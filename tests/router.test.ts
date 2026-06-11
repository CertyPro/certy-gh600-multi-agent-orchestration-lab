import { test } from "node:test";
import assert from "node:assert";

import { route, resolveType, RoutingError } from "../src/orchestrator/router.js";
import type { Task } from "../src/shared/taskSchema.js";

function task(overrides: Partial<Task>): Task {
  return {
    id: "t1",
    type: "triage",
    title: "demo",
    status: "pending",
    ...overrides,
  };
}

test("routes each task type to its matching agent", () => {
  assert.equal(route(task({ type: "triage" })).role, "triage");
  assert.equal(route(task({ type: "plan" })).role, "planner");
  assert.equal(route(task({ type: "code" })).role, "coding");
  assert.equal(route(task({ type: "review" })).role, "review");
  assert.equal(route(task({ type: "release" })).role, "release");
});

test("label override redirects routing", () => {
  // A code task labelled "security" is forced to review.
  const t = task({ type: "code", labels: ["security"] });
  assert.equal(resolveType(t), "review");
  assert.equal(route(t).role, "review");
});

test("hotfix label forces routing to the coding agent", () => {
  const t = task({ type: "plan", labels: ["hotfix"] });
  assert.equal(route(t).role, "coding");
});

test("unknown type throws a RoutingError", () => {
  const bad = task({ type: "nope" as unknown as Task["type"] });
  assert.throws(() => route(bad), RoutingError);
});
