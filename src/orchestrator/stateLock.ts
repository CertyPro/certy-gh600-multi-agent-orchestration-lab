/**
 * In-memory mutex preventing two agents from holding the same resource.
 *
 * The lock is intentionally simple and synchronous so the lab stays
 * deterministic with no timers or network. A resource (for example a file
 * path) can be held by exactly one owner at a time. Acquiring is idempotent for
 * the current owner: the same owner asking again succeeds.
 */

export class LockError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LockError";
  }
}

export class StateLock {
  /** Maps a resource key to the id of the agent currently holding it. */
  private readonly holders = new Map<string, string>();

  /**
   * Try to acquire `resource` for `owner`. Returns true if the owner now holds
   * the lock, false if another owner already holds it. Re-acquiring a lock you
   * already hold returns true.
   */
  acquire(resource: string, owner: string): boolean {
    const current = this.holders.get(resource);
    if (current === undefined) {
      this.holders.set(resource, owner);
      return true;
    }
    return current === owner;
  }

  /**
   * Acquire `resource` for `owner` or throw {@link LockError} if it is held by
   * someone else. Useful when contention is a hard error.
   */
  acquireOrThrow(resource: string, owner: string): void {
    if (!this.acquire(resource, owner)) {
      throw new LockError(
        `resource "${resource}" is locked by "${this.holders.get(resource)}"`,
      );
    }
  }

  /** True if anyone holds `resource`. */
  isLocked(resource: string): boolean {
    return this.holders.has(resource);
  }

  /** Returns the current owner of `resource`, or undefined if free. */
  ownerOf(resource: string): string | undefined {
    return this.holders.get(resource);
  }

  /**
   * Release `resource`. Only the current owner may release it. Returns true on
   * success, false if `owner` does not hold the lock.
   */
  release(resource: string, owner: string): boolean {
    if (this.holders.get(resource) === owner) {
      this.holders.delete(resource);
      return true;
    }
    return false;
  }

  /**
   * Run `fn` while holding `resource`, releasing afterwards even if `fn`
   * throws. Throws {@link LockError} if the resource is already held by another
   * owner.
   */
  withLock<T>(resource: string, owner: string, fn: () => T): T {
    this.acquireOrThrow(resource, owner);
    try {
      return fn();
    } finally {
      this.release(resource, owner);
    }
  }
}
