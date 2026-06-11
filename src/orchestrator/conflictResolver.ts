/**
 * Conflict resolver.
 *
 * When two agents produce output that touches the same file, the orchestrator
 * must decide what to do. This resolver is deterministic:
 *
 *  - Different files: no conflict, both edits are kept.
 *  - Same file, identical content: no conflict, the edits are equivalent.
 *  - Same file, different content: a conflict. We do not silently pick a
 *    winner; we flag it so a human (or a higher level policy) can decide. A
 *    deterministic preferred winner is still suggested for convenience.
 */

import type { AgentResult } from "../shared/taskSchema.js";

export type ConflictKind = "none" | "conflict";

export interface ConflictResolution {
  kind: ConflictKind;
  file?: string;
  /** Human readable explanation. */
  reason: string;
  /**
   * When kind is "conflict", a deterministically chosen suggested winner: the
   * agent whose role sorts first alphabetically. This is only a suggestion; the
   * conflict is still flagged for approval.
   */
  suggestedWinner?: AgentResult;
}

/**
 * Compare two agent results that may touch the same file and decide whether
 * they conflict. Pure and deterministic.
 */
export function resolve(a: AgentResult, b: AgentResult): ConflictResolution {
  if (!a.file || !b.file || a.file !== b.file) {
    return { kind: "none", reason: "edits target different files" };
  }

  if ((a.content ?? "") === (b.content ?? "")) {
    return {
      kind: "none",
      file: a.file,
      reason: "edits to the same file are identical",
    };
  }

  // Same file, divergent content: flag a conflict.
  const suggestedWinner = a.agent <= b.agent ? a : b;
  return {
    kind: "conflict",
    file: a.file,
    reason: `agents "${a.agent}" and "${b.agent}" wrote different content to "${a.file}"`,
    suggestedWinner,
  };
}

/**
 * Resolve a batch of results. Returns one resolution per file that more than
 * one agent touched. Files touched by a single agent produce no resolution.
 */
export function resolveBatch(results: readonly AgentResult[]): ConflictResolution[] {
  const byFile = new Map<string, AgentResult[]>();
  for (const r of results) {
    if (!r.file) continue;
    const list = byFile.get(r.file) ?? [];
    list.push(r);
    byFile.set(r.file, list);
  }

  const resolutions: ConflictResolution[] = [];
  for (const [, group] of byFile) {
    if (group.length < 2) continue;
    // Fold the group pairwise; any conflict makes the whole file a conflict.
    let acc = resolve(group[0], group[1]);
    for (let i = 2; i < group.length && acc.kind === "none"; i++) {
      acc = resolve(group[0], group[i]);
    }
    resolutions.push(acc);
  }
  return resolutions;
}
