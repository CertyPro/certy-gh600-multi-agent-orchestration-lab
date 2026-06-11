/**
 * Release agent.
 *
 * The final stage. It records that a reviewed change is ready to ship. It does
 * not hand off anywhere, so `nextType` is omitted, signalling the end of the
 * pipeline. A human approval check can be enforced before this agent runs (see
 * the handoff manager and the labs).
 */

import type { Task, AgentResult } from "../shared/taskSchema.js";
import type { Agent } from "./triageAgent.js";

export const releaseAgent: Agent = {
  role: "release",

  handle(task: Task): AgentResult {
    return {
      taskId: task.id,
      agent: this.role,
      ok: true,
      output: `Released "${task.title}".`,
    };
  },
};
