/**
 * Triage agent.
 *
 * The entry point of the pipeline. It inspects an incoming task and decides
 * what kind of work it really is, then hands off to planning. In a real system
 * this might classify a bug report; here it is deterministic and rule based.
 */

import type { Task, AgentResult } from "../shared/taskSchema.js";

export interface Agent {
  readonly role: string;
  handle(task: Task): AgentResult;
}

export const triageAgent: Agent = {
  role: "triage",

  handle(task: Task): AgentResult {
    const isBug = (task.labels ?? []).includes("bug");
    const summary = isBug
      ? `Classified "${task.title}" as a bug; routing to planning.`
      : `Accepted "${task.title}"; routing to planning.`;

    return {
      taskId: task.id,
      agent: this.role,
      ok: true,
      output: summary,
      nextType: "plan",
    };
  },
};
