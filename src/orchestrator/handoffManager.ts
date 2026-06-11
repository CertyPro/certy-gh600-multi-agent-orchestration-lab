/**
 * Handoff manager.
 *
 * Encodes which transitions between agent stages are legal. The canonical
 * pipeline is triage -> plan -> code -> review -> release. The review stage may
 * also send work back to code (a failed review). Any transition not in the
 * allow list is rejected, which keeps the orchestration honest.
 */

import type { TaskType } from "../shared/taskSchema.js";

/** The allowed forward (and one backward) handoffs, keyed by source stage. */
const ALLOWED: Readonly<Record<TaskType, readonly TaskType[]>> = {
  triage: ["plan"],
  plan: ["code"],
  code: ["review"],
  review: ["release", "code"],
  release: [],
};

export class HandoffError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HandoffError";
  }
}

/** True if handing off from `from` to `to` is permitted. */
export function canHandoff(from: TaskType, to: TaskType): boolean {
  return ALLOWED[from].includes(to);
}

/**
 * Assert that a handoff is legal, throwing {@link HandoffError} otherwise. Use
 * this to guard the transition before dispatching the next stage.
 */
export function assertHandoff(from: TaskType, to: TaskType): void {
  if (!canHandoff(from, to)) {
    throw new HandoffError(
      `illegal handoff from "${from}" to "${to}"; allowed: ${ALLOWED[from].join(", ") || "none"}`,
    );
  }
}

/** The set of stages that may legally follow `from`. */
export function nextStages(from: TaskType): readonly TaskType[] {
  return ALLOWED[from];
}

/** True if `stage` is terminal (no further handoffs allowed). */
export function isTerminal(stage: TaskType): boolean {
  return ALLOWED[stage].length === 0;
}
