import type { Task } from '../core/types.js'
import { createViteProjectTask } from './create-vite.js'
import { installDependenciesTask } from './install-deps.js'
import { configureAliasesTask } from './configure-aliases.js'
import { configureTailwindTask } from './configure-tailwind.js'
import { generateStructureTask } from './generate-structure.js'
import { initShadcnTask } from './init-shadcn.js'
import { setupEslintTask } from './setup-eslint.js'
import { setupPrettierTask } from './setup-prettier.js'
import { setupHuskyTask } from './setup-husky.js'
import { setupGitTask } from './setup-git.js'
import { generateReadmeTask } from './generate-readme.js'
import { finalizeProjectTask } from './finalize.js'

/**
 * Default scaffold pipeline.
 *
 * Optional features (auth, dark mode, tests, etc.) can be registered as
 * additional tasks without changing the core runner — see `TaskPipeline.register`.
 */
export function getDefaultTasks(): Task[] {
  return [
    createViteProjectTask,
    installDependenciesTask,
    configureAliasesTask,
    configureTailwindTask,
    generateStructureTask,
    initShadcnTask,
    setupEslintTask,
    setupPrettierTask,
    setupHuskyTask,
    generateReadmeTask,
    finalizeProjectTask,
    // Git last so the initial commit includes every generated file.
    setupGitTask,
  ]
}

export {
  createViteProjectTask,
  installDependenciesTask,
  configureAliasesTask,
  configureTailwindTask,
  generateStructureTask,
  initShadcnTask,
  setupEslintTask,
  setupPrettierTask,
  setupHuskyTask,
  setupGitTask,
  generateReadmeTask,
  finalizeProjectTask,
}
