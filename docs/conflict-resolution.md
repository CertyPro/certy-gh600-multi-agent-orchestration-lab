# Conflict resolution

Even with locking, two agents can legitimately produce edits aimed at the same
file (for example a coding agent and a review agent that rewrites a section).
When their outputs disagree, the orchestrator needs a deterministic policy. See
`src/orchestrator/conflictResolver.ts`.

## The rules

Given two `AgentResult` values:

1. Different files: no conflict. Both edits are kept.
2. Same file, identical content: no conflict. The edits are equivalent.
3. Same file, different content: a conflict is flagged.

We deliberately do not silently pick a winner on a real conflict. Instead we
return `kind: "conflict"` so a human (or a higher level policy) decides. For
convenience a deterministic `suggestedWinner` is included: the agent whose role
sorts first alphabetically. This keeps test results stable.

## Batch resolution

`resolveBatch(results)` groups results by file and returns one resolution per
file that more than one agent touched. Files touched by a single agent produce
no resolution, so the output is just the set of decisions that need attention.

## Why flag rather than auto-merge

Silent auto-merge hides disagreement and can ship the wrong change. Flagging:

- keeps a human in the loop for genuine conflicts,
- stays deterministic and testable,
- still offers a suggested resolution so the common case is fast.

See `conflictResolver.test.ts` for the detection and batch behaviour.
