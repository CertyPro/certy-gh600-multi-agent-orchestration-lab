/**
 * Shared task schema for the multi-agent orchestration lab.
 *
 * Every unit of work that flows through the orchestrator is a `Task`. The
 * `validate` helper guarantees that a value is a well formed `Task` before any
 * agent is allowed to act on it. Keeping validation in one place means each
 * agent can trust the shape of its input.
 */

/** The kinds of work the system understands. Each maps to one agent role. */
export type TaskType =
  | "triage"
  | "plan"
  | "code"
  | "review"
  | "release";

/** Lifecycle state of a task as it moves through the pipeline. */
export type TaskStatus =
  | "pending"
  | "in-progress"
  | "blocked"
  | "done";

/**
 * A unit of work. `resource` is the thing an agent will touch (for example a
 * file path); the state lock uses it to stop two agents editing the same thing
 * at once. `labels` allow finer grained routing.
 */
export interface Task {
  id: string;
  type: TaskType;
  title: string;
  status: TaskStatus;
  resource?: string;
  labels?: string[];
  payload?: Record<string, unknown>;
}

/** Result returned by every agent's `handle` method. */
export interface AgentResult {
  taskId: string;
  agent: string;
  ok: boolean;
  output: string;
  /** Optional file the agent produced or changed, used by the conflict resolver. */
  file?: string;
  /** Optional content of that file. */
  content?: string;
  /** The task type the work should hand off to next, if any. */
  nextType?: TaskType;
}

const VALID_TYPES: ReadonlySet<TaskType> = new Set<TaskType>([
  "triage",
  "plan",
  "code",
  "review",
  "release",
]);

const VALID_STATUSES: ReadonlySet<TaskStatus> = new Set<TaskStatus>([
  "pending",
  "in-progress",
  "blocked",
  "done",
]);

/** Result of validating an unknown value against the `Task` shape. */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validate that an arbitrary value is a well formed {@link Task}.
 *
 * This is deterministic and performs no input/output. It returns the full list
 * of problems rather than throwing, so callers can surface every error at once.
 */
export function validate(value: unknown): ValidationResult {
  const errors: string[] = [];

  if (typeof value !== "object" || value === null) {
    return { valid: false, errors: ["task must be a non-null object"] };
  }

  const task = value as Record<string, unknown>;

  if (typeof task.id !== "string" || task.id.length === 0) {
    errors.push("id must be a non-empty string");
  }
  if (typeof task.title !== "string" || task.title.length === 0) {
    errors.push("title must be a non-empty string");
  }
  if (typeof task.type !== "string" || !VALID_TYPES.has(task.type as TaskType)) {
    errors.push(
      `type must be one of: ${[...VALID_TYPES].join(", ")}`,
    );
  }
  if (
    typeof task.status !== "string" ||
    !VALID_STATUSES.has(task.status as TaskStatus)
  ) {
    errors.push(
      `status must be one of: ${[...VALID_STATUSES].join(", ")}`,
    );
  }
  if (task.resource !== undefined && typeof task.resource !== "string") {
    errors.push("resource, when present, must be a string");
  }
  if (
    task.labels !== undefined &&
    !(Array.isArray(task.labels) &&
      task.labels.every((l) => typeof l === "string"))
  ) {
    errors.push("labels, when present, must be an array of strings");
  }

  return { valid: errors.length === 0, errors };
}

/** Convenience guard built on {@link validate}. */
export function isTask(value: unknown): value is Task {
  return validate(value).valid;
}
