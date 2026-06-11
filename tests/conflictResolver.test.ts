import { test } from "node:test";
import assert from "node:assert";

import { resolve, resolveBatch } from "../src/orchestrator/conflictResolver.js";
import type { AgentResult } from "../src/shared/taskSchema.js";

function result(overrides: Partial<AgentResult>): AgentResult {
  return {
    taskId: "t1",
    agent: "coding",
    ok: true,
    output: "",
    ...overrides,
  };
}

test("detects a conflict when two agents edit the same file differently", () => {
  const a = result({ agent: "coding", file: "src/x.ts", content: "A" });
  const b = result({ agent: "review", file: "src/x.ts", content: "B" });
  const res = resolve(a, b);
  assert.equal(res.kind, "conflict");
  assert.equal(res.file, "src/x.ts");
  // Deterministic suggested winner is the alphabetically first agent role.
  assert.equal(res.suggestedWinner?.agent, "coding");
});

test("no conflict when files differ", () => {
  const a = result({ file: "src/a.ts", content: "A" });
  const b = result({ file: "src/b.ts", content: "B" });
  assert.equal(resolve(a, b).kind, "none");
});

test("no conflict when same file has identical content", () => {
  const a = result({ agent: "coding", file: "src/x.ts", content: "same" });
  const b = result({ agent: "review", file: "src/x.ts", content: "same" });
  assert.equal(resolve(a, b).kind, "none");
});

test("resolveBatch flags only files touched by more than one agent", () => {
  const results: AgentResult[] = [
    result({ agent: "coding", file: "src/x.ts", content: "A" }),
    result({ agent: "review", file: "src/x.ts", content: "B" }),
    result({ agent: "coding", file: "src/solo.ts", content: "C" }),
  ];
  const resolutions = resolveBatch(results);
  assert.equal(resolutions.length, 1);
  assert.equal(resolutions[0].kind, "conflict");
  assert.equal(resolutions[0].file, "src/x.ts");
});
