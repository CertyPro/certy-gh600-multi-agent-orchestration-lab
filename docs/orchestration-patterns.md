# Orchestration patterns

This lab demonstrates the core patterns from GH-600 domain 5.0, Multi-Agent
Systems and Orchestration. The goal is to show, in deterministic TypeScript, how
several narrow agents combine into a reliable pipeline.

## Specialist agents

Rather than one large agent, work is split across small, single-purpose agents:

- triage: classify and accept incoming work
- planner: turn work into a concrete plan
- coding: produce the change
- review: gate the change against rules
- release: ship the reviewed change

Each agent exposes the same `handle(task)` contract and returns an
`AgentResult`. Narrow roles are easier to test, reason about, and replace.

## Central router

A single router maps a task to exactly one agent based on the task `type`, with
optional label overrides. Centralising routing keeps the control flow in one
predictable place. See `src/orchestrator/router.ts`.

## Sequential pipeline with handoffs

The default topology is a sequential chain:

```
triage -> plan -> code -> review -> release
```

Each agent declares the next stage via `nextType`. The pipeline only proceeds if
the transition is allowed by the handoff manager. See
`src/orchestrator/pipeline.ts`.

## Feedback loop

Review may send work back to coding. This is the one backward edge in the graph
and shows how orchestration handles rework without breaking the rules.

## Shared state with locking

Agents coordinate through a shared store. Writes require holding a lock on the
key, which prevents two agents clobbering the same resource. See
`state-locking.md`.

## Human in the loop

Set `requireApprovalBeforeRelease` to pause the pipeline before the final merge,
modelling a human approval gate.

## Further reading

- Certy: https://certy.pro
- CertyPro on GitHub: https://github.com/CertyPro
