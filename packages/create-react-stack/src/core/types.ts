import type { PackageManager } from '../utils/packageManager.js'

/**
 * Options collected from CLI flags and interactive prompts.
 */
export interface CreateOptions {
  projectName: string
  packageManager: PackageManager
  git: boolean
  install: boolean
  shadcn: boolean
  husky: boolean
  /** Target directory (absolute). Derived from projectName when not provided. */
  targetDir: string
  /** Skip interactive prompts entirely. */
  yes: boolean
}

/**
 * Shared mutable context passed through every task in the pipeline.
 */
export interface TaskContext {
  options: CreateOptions
  /** Absolute path to the generated project root. */
  projectDir: string
  /** Soft failures that should not abort the pipeline. */
  warnings: string[]
  /** Extra metadata tasks may attach for downstream consumers. */
  meta: Record<string, unknown>
}

/**
 * A discrete, named unit of work in the scaffold pipeline.
 * New optional features can register themselves as tasks (plugin-like).
 */
export interface Task {
  /** Unique id used for logging and conditional skips. */
  id: string
  /** Human-readable label shown in the CLI spinner. */
  title: string
  /**
   * Return false to skip this task for the current options.
   * Defaults to always run when omitted.
   */
  shouldRun?: (ctx: TaskContext) => boolean | Promise<boolean>
  /** Execute the task. Throw to abort the pipeline. */
  run: (ctx: TaskContext) => Promise<void>
}

export interface TaskResult {
  id: string
  title: string
  status: 'success' | 'skipped' | 'failed'
  error?: Error
  durationMs: number
}
