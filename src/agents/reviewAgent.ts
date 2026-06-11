/**
 * Review agent.
 *
 * Checks the coding agent's output against simple deterministic rules. If the
 * work passes review it hands off to release; otherwise it blocks and reports
 * why. This models the human-or-automated gate before a final merge.
 */

import type { Task, AgentResult } from "../shared/taskSchema.js";
import type { Agent } from "./triageAgent.js";

export const reviewAgent: Agent = {
  role: "review",

  handle(task: Task): AgentResult {
    const content = typeof task.payload?.content === "string"
      ? (task.payload.content as string)
      : "";

    const hasExport = content.includes("export");
    if (!hasExport) {
      return {
        taskId: task.id,
        agent: this.role,
        ok: false,
        output: `Review failed: no export found for "${task.title}".`,
      };
    }

    return {
      taskId: task.id,
      agent: this.role,
      ok: true,
      output: `Review passed for "${task.title}".`,
      nextType: "release",
    };
  },
};
