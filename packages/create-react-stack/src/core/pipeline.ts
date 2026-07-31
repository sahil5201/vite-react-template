import type { Task, TaskContext, TaskResult } from './types.js'
import { logger } from '../utils/logger.js'
import { createSpinner } from '../utils/spinner.js'

/**
 * Runs a sequence of tasks with shared context.
 * Designed so future generators / optional features can be registered as tasks.
 */
export class TaskPipeline {
  private readonly tasks: Task[] = []

  register(task: Task): this {
    this.tasks.push(task)
    return this
  }

  registerMany(tasks: Task[]): this {
    for (const task of tasks) {
      this.tasks.push(task)
    }
    return this
  }

  async run(ctx: TaskContext): Promise<TaskResult[]> {
    const results: TaskResult[] = []

    for (const task of this.tasks) {
      const shouldRun = task.shouldRun ? await task.shouldRun(ctx) : true

      if (!shouldRun) {
        results.push({
          id: task.id,
          title: task.title,
          status: 'skipped',
          durationMs: 0,
        })
        logger.info(`Skipped: ${task.title}`)
        continue
      }

      const spinner = createSpinner(task.title).start()
      const started = Date.now()

      try {
        await task.run(ctx)
        const durationMs = Date.now() - started
        spinner.succeed(`${task.title}`)
        results.push({
          id: task.id,
          title: task.title,
          status: 'success',
          durationMs,
        })
      } catch (error) {
        const durationMs = Date.now() - started
        const err = error instanceof Error ? error : new Error(String(error))
        spinner.fail(`${task.title}`)
        results.push({
          id: task.id,
          title: task.title,
          status: 'failed',
          error: err,
          durationMs,
        })
        throw err
      }
    }

    return results
  }
}

/**
 * Helper to define a task with inferred typing.
 */
export function defineTask(task: Task): Task {
  return task
}
