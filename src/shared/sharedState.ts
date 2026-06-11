/**
 * A shared key/value store guarded by a {@link StateLock}.
 *
 * Agents read and write shared state through this store. Writes require the
 * caller to hold the lock for the key being written, which is how the lab
 * demonstrates safe concurrent access without two agents clobbering each other.
 */

import { StateLock, LockError } from "../orchestrator/stateLock.js";

export interface StoreEntry<T = unknown> {
  value: T;
  /** The owner that last wrote this entry. */
  writtenBy: string;
  /** A monotonically increasing version, useful for optimistic checks. */
  version: number;
}

export class SharedState {
  private readonly data = new Map<string, StoreEntry>();
  readonly lock: StateLock;

  constructor(lock: StateLock = new StateLock()) {
    this.lock = lock;
  }

  /** Read the current value for `key`, or undefined if unset. */
  get<T = unknown>(key: string): T | undefined {
    return this.data.get(key)?.value as T | undefined;
  }

  /** Read the full entry (value plus metadata) for `key`. */
  getEntry<T = unknown>(key: string): StoreEntry<T> | undefined {
    return this.data.get(key) as StoreEntry<T> | undefined;
  }

  /**
   * Write `value` to `key` on behalf of `owner`. The owner must already hold
   * the lock for `key`, otherwise a {@link LockError} is thrown. This forces
   * agents to coordinate through the lock before mutating shared state.
   */
  set<T>(key: string, value: T, owner: string): void {
    if (this.lock.ownerOf(key) !== owner) {
      throw new LockError(
        `owner "${owner}" must hold the lock on "${key}" before writing`,
      );
    }
    const previous = this.data.get(key);
    this.data.set(key, {
      value,
      writtenBy: owner,
      version: (previous?.version ?? 0) + 1,
    });
  }

  /**
   * Acquire the lock for `key`, write `value`, then release. A convenience for
   * the common case of a single isolated write.
   */
  setLocked<T>(key: string, value: T, owner: string): void {
    this.lock.withLock(key, owner, () => this.set(key, value, owner));
  }

  /** All keys currently present in the store. */
  keys(): string[] {
    return [...this.data.keys()];
  }
}
