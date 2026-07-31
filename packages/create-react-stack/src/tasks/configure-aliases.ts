import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { pathExists, readJson, writeJson, writeFile } from '../utils/files.js'
import { viteConfigTemplate } from '../templates/files.js'

/**
 * Step 7 — configure `@` → `src` path alias in TypeScript + Vite.
 */
export const configureAliasesTask = defineTask({
  id: 'configure-aliases',
  title: 'Configure path aliases',
  async run(ctx) {
    const { projectDir } = ctx

    await writeFile(
      path.join(projectDir, 'vite.config.ts'),
      viteConfigTemplate(),
    )

    await patchTsconfig(path.join(projectDir, 'tsconfig.json'))
    await patchTsconfig(path.join(projectDir, 'tsconfig.app.json'))
  },
})

async function patchTsconfig(filePath: string): Promise<void> {
  if (!(await pathExists(filePath))) return

  const tsconfig = await readJson<Record<string, unknown>>(filePath)
  const compilerOptions =
    (tsconfig.compilerOptions as Record<string, unknown> | undefined) ?? {}

  tsconfig.compilerOptions = {
    ...compilerOptions,
    baseUrl: '.',
    paths: {
      '@/*': ['./src/*'],
    },
    // TypeScript 6+ deprecates baseUrl; keep paths working until the ecosystem migrates.
    ignoreDeprecations: '6.0',
  }

  await writeJson(filePath, tsconfig)
}
