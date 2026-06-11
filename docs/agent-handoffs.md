# Agent handoffs

A handoff is the transfer of a task from one agent stage to the next. Allowing
arbitrary handoffs would make the system unpredictable, so the handoff manager
keeps an explicit allow list. See `src/orchestrator/handoffManager.ts`.

## Allowed handoffs

| From    | Allowed next stages |
| ------- | ------------------- |
| triage  | plan                |
| plan    | code                |
| code    | review              |
| review  | release, code       |
| release | (terminal)          |

The single backward edge, review back to code, lets a failed review send the
work for rework rather than shipping it.

## How it is enforced

Each agent returns a `nextType`. Before the pipeline dispatches that next stage
it calls `assertHandoff(currentStage, nextType)`. An illegal transition throws a
`HandoffError`, so a misbehaving agent cannot skip review or jump straight to
release.

## Why explicit handoffs matter

- Predictability: the full set of legal transitions is visible in one table.
- Safety: stages cannot be skipped (for example triage to release).
- Auditability: every transition is checked and can be traced.

## Example

```
triage --(plan)--> planner --(code)--> coding --(review)--> review --(release)--> release
                                                  |
                                                  +--(code)--> coding   (failed review rework)
```

Try changing an agent's `nextType` to an illegal value and watch
`handoff.test.ts` and the pipeline reject it.
