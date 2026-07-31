/**
 * Programmatic API for create-react-stack.
 * Useful for tests and future tooling integrations.
 */
export { createCommand } from './commands/create.js'
export { TaskPipeline, defineTask } from './core/pipeline.js'
export {
  createTaskContext,
  resolveTargetDir,
  resolveProjectBasename,
} from './core/context.js'
export {
  registerPlugin,
  getRegisteredPlugins,
  resolvePluginTasks,
  clearPlugins,
  type Plugin,
} from './core/plugins.js'
export type {
  CreateOptions,
  Task,
  TaskContext,
  TaskResult,
} from './core/types.js'
export { getDefaultTasks } from './tasks/index.js'
export {
  detectPackageManagerFromUserAgent,
  type PackageManager,
} from './utils/packageManager.js'
