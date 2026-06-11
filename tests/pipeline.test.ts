import { test } from "node:test";
import assert from "node:assert";

import { runPipeline } from "../src/orchestrator/pipeline.js";
import { validate } from "../src/shared/taskSchema.js";
import type { Task } from "../src/shared/taskSchema.js";

const baseTask: Task = {
  id: "t1",
  type: "triage",
  title: "demo feature",
  status: "pending",
  resource: "src/feature.ts",
};

test("a valid task flows through all five stages to release", () => {
  const run = runPipeline(baseTask);
  assert.equal(run.completed, true);
  assert.deepEqual(
    run.trace.map((t) => t.stage),
    ["triage", "plan", "code", "review", "release"],
  );
});

test("human approval gate halts before release", () => {
  const run = runPipeline(baseTask, { requireApprovalBeforeRelease: true });
  assert.equal(run.completed, false);
  assert.equal(run.awaitingApproval, true);
  assert.equal(run.trace.at(-1)?.stage, "review");
});

test("schema validate rejects malformed tasks and accepts good ones", () => {
  assert.equal(validate(baseTask).valid, true);
  const bad = validate({ id: "", type: "wat", title: "", status: "pending" });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 1);
});
