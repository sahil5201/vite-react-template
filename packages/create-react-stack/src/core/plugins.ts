import type { Task } from '../core/types.js'

/**
 * Lightweight plugin registry so future optional features
 * (auth providers, dark mode, Vitest, Playwright, etc.) can
 * contribute tasks without modifying the core pipeline.
 *
 * Example:
 * ```ts
 * registerPlugin({
 *   id: 'vitest',
 *   name: 'Vitest',
 *   tasks: [setupVitestTask],
 * })
 * ```
 */
export interface Plugin {
  id: string
  name: string
  description?: string
  /** Tasks contributed by this plugin, appended after the default pipeline. */
  tasks: Task[]
  /**
   * When provided, the plugin only activates if this returns true
   * for the current create options / context flags.
   */
  enabled?: (flags: Record<string, unknown>) => boolean
}

const plugins = new Map<string, Plugin>()

export function registerPlugin(plugin: Plugin): void {
  if (plugins.has(plugin.id)) {
    throw new Error(`Plugin "${plugin.id}" is already registered.`)
  }
  plugins.set(plugin.id, plugin)
}

export function getRegisteredPlugins(): Plugin[] {
  return [...plugins.values()]
}

export function resolvePluginTasks(
  flags: Record<string, unknown> = {},
): Task[] {
  return getRegisteredPlugins()
    .filter((plugin) => (plugin.enabled ? plugin.enabled(flags) : true))
    .flatMap((plugin) => plugin.tasks)
}

export function clearPlugins(): void {
  plugins.clear()
}
