/**
 * Sample pipeline run.
 *
 * Shows a single task flowing through every agent: triage -> plan -> code ->
 * review -> release. Run it with:
 *
 *   node --import tsx src/examples/samplePipeline.ts
 *
 * The output is deterministic, so it doubles as a readable trace of how the
 * orchestrator behaves.
 */

import type { Task } from "../shared/taskSchema.js";
import { runPipeline } from "../orchestrator/pipeline.js";

export const sampleTask: Task = {
  id: "GH-600-demo",
  type: "triage",
  title: "Add a multi-agent orchestration helper",
  status: "pending",
  resource: "src/feature.ts",
  labels: ["feature"],
};

export function runSample(): void {
  const run = runPipeline(sampleTask);
  // eslint-disable-next-line no-console
  console.log(`Pipeline completed: ${run.completed}`);
  for (const entry of run.trace) {
    // eslint-disable-next-line no-console
    console.log(
      `  step ${entry.step} [${entry.stage}] ${entry.agent}: ${entry.output}`,
    );
  }
}

// Run automatically when invoked directly.
if (import.meta.url === `file://${process.argv[1]}`) {
  runSample();
}
