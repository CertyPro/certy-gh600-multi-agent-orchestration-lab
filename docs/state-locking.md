# State locking

When several agents share a resource, two of them writing at once can corrupt
state or silently overwrite each other. This lab uses a simple in-memory mutex
to make concurrent access safe and deterministic. See
`src/orchestrator/stateLock.ts` and `src/shared/sharedState.ts`.

## The lock

`StateLock` maps a resource key (for example a file path) to the id of the agent
that currently holds it.

- `acquire(resource, owner)` succeeds if the resource is free or already held by
  the same owner; otherwise it returns false.
- `acquireOrThrow` turns contention into a `LockError`.
- `release(resource, owner)` only succeeds for the current owner.
- `withLock(resource, owner, fn)` runs `fn` while holding the lock and always
  releases afterwards, even if `fn` throws.

## Guarded shared state

`SharedState.set(key, value, owner)` refuses to write unless `owner` already
holds the lock for `key`. This forces agents to coordinate through the lock
before mutating anything. `setLocked` is the convenience for an isolated write:
acquire, write, release.

## How the pipeline uses it

The pipeline runs every agent inside `withLock` on the task resource. Because a
resource can only be held by one owner at a time, two agents can never edit the
same file concurrently. The lab proves this in `stateLock.test.ts`.

## Design notes

- Synchronous and in-memory: no timers, no network, fully deterministic.
- Re-entrant for the same owner: an agent can re-acquire its own lock.
- Ownership checked on release: a non-owner cannot free someone else's lock.
