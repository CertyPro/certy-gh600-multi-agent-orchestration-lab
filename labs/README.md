# Labs: Multi-Agent Systems and Orchestration (GH-600 domain 5.0)

Eight hands-on labs that build on the source in `src/`. Each lab tells you what
to change and how to prove it with the test runner. Run the suite at any time:

```bash
npm test
npm run typecheck
```

Everything is deterministic and offline. No network, no API keys.

---

## Lab 1: Specialist roles

Goal: understand why work is split across narrow agents.

- Read every file in `src/agents/`. Each agent has a `role` and a deterministic
  `handle(task)`.
- Add a new agent, `docsAgent`, with role `"docs"` that returns an `AgentResult`
  describing a documentation update.
- Confirm it type-checks with `npm run typecheck`.

## Lab 2: Route tasks

Goal: send each task to the right agent.

- Read `src/orchestrator/router.ts`.
- Register your `docsAgent` so a new task type `docs` routes to it. (You will
  also extend `TaskType` in `src/shared/taskSchema.ts`.)
- Add a case to `tests/router.test.ts` asserting the new route. Run `npm test`.

## Lab 3: Handoff rules

Goal: control which stage may follow which.

- Read `src/orchestrator/handoffManager.ts` and `docs/agent-handoffs.md`.
- Allow a handoff from `release` to `docs` (ship, then document).
- Prove the new legal handoff and confirm an illegal one (for example `triage`
  to `release`) still throws in `tests/handoff.test.ts`.

## Lab 4: State locking

Goal: coordinate shared state safely.

- Read `src/orchestrator/stateLock.ts` and `docs/state-locking.md`.
- Use `withLock` to perform two sequential guarded writes by different owners on
  the same key, and assert the final value and version.

## Lab 5: Prevent two agents editing the same file

Goal: prove the mutex stops contention.

- In `tests/stateLock.test.ts`, acquire a resource as `"coding"` then assert a
  second acquire as `"review"` returns false and that `acquireOrThrow` throws.
- Explain in a comment why this prevents concurrent edits to one file.

## Lab 6: Resolve conflicting outputs

Goal: detect and flag conflicts deterministically.

- Read `src/orchestrator/conflictResolver.ts` and `docs/conflict-resolution.md`.
- Construct two results that write different content to the same file and assert
  `resolve` returns `kind: "conflict"` with a stable `suggestedWinner`.
- Add a third result on a different file and assert `resolveBatch` flags only
  the shared file.

## Lab 7: Human approval before final merge

Goal: insert a human gate.

- Read `runPipeline` in `src/orchestrator/pipeline.ts`.
- Run the sample task with `{ requireApprovalBeforeRelease: true }` and assert
  the run halts at `review`, with `awaitingApproval === true` and
  `completed === false`.

## Lab 8: Orchestration trace logs

Goal: make a run auditable.

- Run `node --import tsx src/examples/samplePipeline.ts` and read the printed
  trace.
- Compare it to `src/examples/sample-pipeline.json`.
- In a test, assert the trace stages equal
  `["triage", "plan", "code", "review", "release"]` (see `tests/pipeline.test.ts`).

---

When all labs are done, `npm test` and `npm run typecheck` should still pass.

More: https://certy.pro and https://github.com/CertyPro
