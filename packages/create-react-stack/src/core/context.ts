import path from 'node:path'
import type { CreateOptions, TaskContext } from './types.js'

export function createTaskContext(options: CreateOptions): TaskContext {
  return {
    options,
    projectDir: options.targetDir,
    warnings: [],
    meta: {},
  }
}

export function resolveTargetDir(projectName: string, cwd = process.cwd()): string {
  if (projectName === '.' || projectName === './') {
    return cwd
  }
  return path.resolve(cwd, projectName)
}

/** Basename used for package.json name / Vite folder when a path is passed. */
export function resolveProjectBasename(projectName: string): string {
  if (projectName === '.' || projectName === './') {
    return path.basename(process.cwd())
  }
  return path.basename(path.resolve(projectName))
}
