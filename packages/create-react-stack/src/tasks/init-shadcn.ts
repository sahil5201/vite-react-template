import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { writeFile, pathExists, readJson, writeJson } from '../utils/files.js'
import { shadcnComponentsJsonTemplate } from '../templates/files.js'
import { installPackages, runPackageBinary } from '../utils/packageManager.js'
import { CreateReactStackError } from '../utils/errors.js'

/**
 * Step 4 — configure shadcn/ui (New York / slate) and add a Button example.
 *
 * We intentionally skip `shadcn init` prompts (still interactive in current CLIs)
 * and instead write a deterministic `components.json`, then `shadcn add button`.
 */
export const initShadcnTask = defineTask({
  id: 'init-shadcn',
  title: 'Initialize shadcn/ui',
  shouldRun: (ctx) => ctx.options.shadcn,
  async run(ctx) {
    const { packageManager, install } = ctx.options
    const cwd = ctx.projectDir

    await ensureTsconfigForShadcn(cwd)

    await writeFile(
      path.join(cwd, 'components.json'),
      shadcnComponentsJsonTemplate(),
    )

    if (!install) {
      ctx.warnings.push(
        'Skipped running shadcn CLI because dependencies were not installed. Wrote components.json — run `npx shadcn@latest add button` after installing.',
      )
      return
    }

    try {
      await installPackages(
        packageManager,
        [
          'clsx',
          'class-variance-authority',
          'tailwind-merge',
          'lucide-react',
          'radix-ui',
        ],
        { cwd },
      )
    } catch {
      // Already present from the earlier install step.
    }

    try {
      await runPackageBinary(
        packageManager,
        'shadcn@latest',
        ['add', 'button', '--yes', '--overwrite'],
        { cwd },
      )
    } catch (error) {
      throw new CreateReactStackError(
        'Failed to add shadcn Button component. You can retry with `npx shadcn@latest add button`.',
        { cause: error },
      )
    }
  },
})

async function ensureTsconfigForShadcn(cwd: string): Promise<void> {
  for (const file of ['tsconfig.json', 'tsconfig.app.json']) {
    const filePath = path.join(cwd, file)
    if (!(await pathExists(filePath))) continue

    const tsconfig = await readJson<Record<string, unknown>>(filePath)
    const compilerOptions =
      (tsconfig.compilerOptions as Record<string, unknown> | undefined) ?? {}

    tsconfig.compilerOptions = {
      ...compilerOptions,
      baseUrl: '.',
      paths: {
        '@/*': ['./src/*'],
      },
      ignoreDeprecations: '6.0',
    }

    await writeJson(filePath, tsconfig)
  }
}
