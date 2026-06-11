/**
 * Task queue.
 *
 * A first in, first out queue of tasks waiting to be dispatched to agents.
 * Deterministic and synchronous: enqueue puts a task at the back, dequeue takes
 * one from the front.
 */

import type { Task } from "../shared/taskSchema.js";

export class TaskQueue {
  private readonly items: Task[] = [];

  /** Add a task to the back of the queue. */
  enqueue(task: Task): void {
    this.items.push(task);
  }

  /** Add several tasks, preserving their order. */
  enqueueAll(tasks: readonly Task[]): void {
    for (const task of tasks) {
      this.enqueue(task);
    }
  }

  /** Remove and return the task at the front, or undefined if empty. */
  dequeue(): Task | undefined {
    return this.items.shift();
  }

  /** Look at the front task without removing it. */
  peek(): Task | undefined {
    return this.items[0];
  }

  /** Number of tasks waiting. */
  get size(): number {
    return this.items.length;
  }

  /** True if the queue has no tasks. */
  isEmpty(): boolean {
    return this.items.length === 0;
  }

  /** A snapshot of queued task ids in order, for tracing and tests. */
  snapshot(): string[] {
    return this.items.map((t) => t.id);
  }
}
