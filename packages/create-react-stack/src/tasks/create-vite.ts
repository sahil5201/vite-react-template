import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { resolveProjectBasename } from '../core/context.js'
import {
  assertEmptyOrMissingDir,
  pathExists,
} from '../utils/files.js'
import {
  ensurePackageManagerAvailable,
  getCreateViteArgs,
} from '../utils/packageManager.js'
import { runCommand } from '../utils/shell.js'
import { CreateReactStackError } from '../utils/errors.js'

/**
 * Step 1 — scaffold a Vite React + TypeScript project with the selected PM.
 */
export const createViteProjectTask = defineTask({
  id: 'create-vite',
  title: 'Create Vite React + TypeScript project',
  async run(ctx) {
    const { options, projectDir } = ctx
    const { projectName, packageManager } = options

    await ensurePackageManagerAvailable(packageManager)
    await assertEmptyOrMissingDir(projectDir, projectName)

    const useCurrentDir = projectName === '.' || projectName === './'
    const parentDir = useCurrentDir ? projectDir : path.dirname(projectDir)
    const folderName = useCurrentDir
      ? '.'
      : resolveProjectBasename(projectName)

    const { command, args } = getCreateViteArgs(packageManager, folderName)

    await runCommand(command, args, {
      cwd: parentDir,
      description: 'Failed to create Vite project',
    })

    if (!(await pathExists(projectDir))) {
      throw new CreateReactStackError(
        `Vite project was not created at ${projectDir}`,
      )
    }

    ctx.meta.packageName =
      folderName === '.' ? resolveProjectBasename('.') : folderName
  },
})
