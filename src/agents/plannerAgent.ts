/**
 * Planner agent.
 *
 * Turns a triaged task into a concrete plan and hands off to coding. The plan
 * is deterministic: it derives the target file from the task resource so the
 * downstream coding agent knows what to touch.
 */

import type { Task, AgentResult } from "../shared/taskSchema.js";
import type { Agent } from "./triageAgent.js";

export const plannerAgent: Agent = {
  role: "planner",

  handle(task: Task): AgentResult {
    const file = task.resource ?? `src/${task.id}.ts`;
    const plan = [
      `1. Define the change for "${task.title}".`,
      `2. Edit ${file}.`,
      `3. Add a test for the change.`,
    ].join(" ");

    return {
      taskId: task.id,
      agent: this.role,
      ok: true,
      output: `Plan ready: ${plan}`,
      file,
      nextType: "code",
    };
  },
};
