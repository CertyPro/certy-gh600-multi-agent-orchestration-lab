/**
 * Pipeline runner.
 *
 * Ties the orchestrator pieces together: it routes a task to an agent, runs the
 * agent under a state lock on the task resource, validates each legal handoff,
 * and records an ordered trace. The run is deterministic and stops at the
 * release stage or when an agent fails review.
 *
 * Set `requireApprovalBeforeRelease` to model a human gate: the pipeline halts
 * just before release and reports that approval is needed.
 */

import type { Task, AgentResult, TaskType } from "../shared/taskSchema.js";
import { route } from "./router.js";
import { assertHandoff } from "./handoffManager.js";
import { StateLock } from "./stateLock.js";

export interface TraceEntry {
  step: number;
  stage: TaskType;
  agent: string;
  ok: boolean;
  output: string;
}

export interface PipelineOptions {
  lock?: StateLock;
  /** If true, stop before the release stage and request approval. */
  requireApprovalBeforeRelease?: boolean;
}

export interface PipelineRun {
  trace: TraceEntry[];
  results: AgentResult[];
  completed: boolean;
  /** True when halted at the human approval gate. */
  awaitingApproval: boolean;
}

/**
 * Run `task` through the agent pipeline, following each agent's `nextType` and
 * enforcing legal handoffs. Returns the trace and the per-stage results.
 */
export function runPipeline(task: Task, options: PipelineOptions = {}): PipelineRun {
  const lock = options.lock ?? new StateLock();
  const trace: TraceEntry[] = [];
  const results: AgentResult[] = [];

  let current: Task = { ...task };
  let step = 0;

  while (true) {
    const stage = current.type;

    if (options.requireApprovalBeforeRelease && stage === "release") {
      return {
        trace,
        results,
        completed: false,
        awaitingApproval: true,
      };
    }

    const agent = route(current);
    const resource = current.resource ?? `task:${current.id}`;

    const result = lock.withLock(resource, agent.role, () => agent.handle(current));
    step += 1;
    results.push(result);
    trace.push({
      step,
      stage,
      agent: result.agent,
      ok: result.ok,
      output: result.output,
    });

    if (!result.ok || result.nextType === undefined) {
      return {
        trace,
        results,
        completed: result.ok && result.nextType === undefined,
        awaitingApproval: false,
      };
    }

    assertHandoff(stage, result.nextType);

    // Carry forward any content the next stage needs to inspect.
    current = {
      ...current,
      type: result.nextType,
      resource: result.file ?? current.resource,
      payload: {
        ...(current.payload ?? {}),
        ...(result.content !== undefined ? { content: result.content } : {}),
      },
    };
  }
}
