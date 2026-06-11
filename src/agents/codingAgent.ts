/**
 * Coding agent.
 *
 * Produces the actual file content for a planned change and hands off to
 * review. The output content is deterministic and derived from the task so the
 * conflict resolver can reason about what was written.
 */

import type { Task, AgentResult } from "../shared/taskSchema.js";
import type { Agent } from "./triageAgent.js";

export const codingAgent: Agent = {
  role: "coding",

  handle(task: Task): AgentResult {
    const file = task.resource ?? `src/${task.id}.ts`;
    const content = `// generated for ${task.id}\nexport const ${sanitize(task.id)} = ${JSON.stringify(task.title)};\n`;

    return {
      taskId: task.id,
      agent: this.role,
      ok: true,
      output: `Wrote ${file}.`,
      file,
      content,
      nextType: "review",
    };
  },
};

/** Turn a task id into a safe identifier for generated code. */
function sanitize(id: string): string {
  const cleaned = id.replace(/[^A-Za-z0-9_]/g, "_");
  return /^[A-Za-z_]/.test(cleaned) ? cleaned : `t_${cleaned}`;
}
