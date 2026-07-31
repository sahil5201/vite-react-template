import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { resolveProjectBasename } from '../core/context.js'
import { writeFile } from '../utils/files.js'
import { readmeTemplate } from '../templates/files.js'
import { getDevScript } from '../utils/packageManager.js'

/**
 * Step 12 — generate a project README with stack, scripts, and structure.
 */
export const generateReadmeTask = defineTask({
  id: 'generate-readme',
  title: 'Generate README',
  async run(ctx) {
    const { projectDir, options } = ctx
    const projectName =
      (ctx.meta.packageName as string | undefined) ??
      resolveProjectBasename(options.projectName)

    await writeFile(
      path.join(projectDir, 'README.md'),
      readmeTemplate({
        projectName,
        packageManager: options.packageManager,
        withShadcn: options.shadcn,
        withHusky: options.husky,
        devScript: getDevScript(options.packageManager),
      }),
    )
  },
})
