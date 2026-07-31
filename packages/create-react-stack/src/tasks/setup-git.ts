import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { writeFile, pathExists } from '../utils/files.js'
import { gitignoreTemplate } from '../templates/files.js'
import {
  initGitRepo,
  createInitialCommit,
  isInsideGitRepo,
  isGitAvailable,
} from '../utils/git.js'

/**
 * Step 11 — optional git init + .gitignore + initial commit.
 */
export const setupGitTask = defineTask({
  id: 'setup-git',
  title: 'Initialize Git repository',
  shouldRun: (ctx) => ctx.options.git,
  async run(ctx) {
    const { projectDir } = ctx

    await writeFile(path.join(projectDir, '.gitignore'), gitignoreTemplate())

    if (!(await isGitAvailable())) {
      ctx.warnings.push(
        'Git is not available on PATH; skipped git init and initial commit.',
      )
      return
    }

    if (!(await isInsideGitRepo(projectDir))) {
      await initGitRepo(projectDir)
    }

    // Vite's create may already have initialized git — still create our commit.
    try {
      await createInitialCommit(projectDir)
    } catch {
      ctx.warnings.push(
        'Could not create the initial git commit. You can commit manually.',
      )
    }

    // Ensure .gitignore from Vite template was replaced (idempotent write above).
    if (!(await pathExists(path.join(projectDir, '.gitignore')))) {
      await writeFile(path.join(projectDir, '.gitignore'), gitignoreTemplate())
    }
  },
})
