/**
 * Router.
 *
 * Maps a task to the single agent responsible for its type. Routing is by the
 * task `type` field, which keeps the system predictable. A label override is
 * supported for the common case of forcing a task to a specialist (for example
 * a task labelled "security" can still be routed to review).
 */

import type { Task, TaskType } from "../shared/taskSchema.js";
import type { Agent } from "../agents/triageAgent.js";
import { triageAgent } from "../agents/triageAgent.js";
import { plannerAgent } from "../agents/plannerAgent.js";
import { codingAgent } from "../agents/codingAgent.js";
import { reviewAgent } from "../agents/reviewAgent.js";
import { releaseAgent } from "../agents/releaseAgent.js";

/** The registry of agents keyed by the task type each one handles. */
export const agentsByType: Readonly<Record<TaskType, Agent>> = {
  triage: triageAgent,
  plan: plannerAgent,
  code: codingAgent,
  review: reviewAgent,
  release: releaseAgent,
};

/** Labels that force routing to a specific task type regardless of `type`. */
const LABEL_OVERRIDES: Readonly<Record<string, TaskType>> = {
  security: "review",
  hotfix: "code",
};

export class RoutingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RoutingError";
  }
}

/**
 * Resolve which task type a task should be routed to, applying any label
 * override. Pure and deterministic.
 */
export function resolveType(task: Task): TaskType {
  for (const label of task.labels ?? []) {
    const override = LABEL_OVERRIDES[label];
    if (override) {
      return override;
    }
  }
  return task.type;
}

/**
 * Return the agent that should handle `task`. Throws {@link RoutingError} if no
 * agent is registered for the resolved type.
 */
export function route(task: Task): Agent {
  const type = resolveType(task);
  const agent = agentsByType[type];
  if (!agent) {
    throw new RoutingError(`no agent registered for type "${type}"`);
  }
  return agent;
}
