import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { writeFile, pathExists, readJson, writeJson } from '../utils/files.js'
import { eslintConfigTemplate } from '../templates/files.js'

/**
 * Step 8 — modern ESLint flat config for TypeScript + React + Hooks.
 */
export const setupEslintTask = defineTask({
  id: 'setup-eslint',
  title: 'Setup ESLint',
  async run(ctx) {
    const { projectDir } = ctx

    await writeFile(
      path.join(projectDir, 'eslint.config.js'),
      eslintConfigTemplate(),
    )

    // Remove legacy ESLint configs from the Vite template if present.
    for (const legacy of [
      '.eslintrc.cjs',
      '.eslintrc.js',
      '.eslintrc.json',
      'eslint.config.ts',
    ]) {
      const target = path.join(projectDir, legacy)
      if (await pathExists(target)) {
        const fs = await import('fs-extra')
        await fs.remove(target)
      }
    }

    await updatePackageScripts(projectDir)
  },
})

async function updatePackageScripts(projectDir: string): Promise<void> {
  const pkgPath = path.join(projectDir, 'package.json')
  if (!(await pathExists(pkgPath))) return

  const pkg = await readJson<Record<string, unknown>>(pkgPath)
  const scripts = (pkg.scripts as Record<string, string> | undefined) ?? {}

  pkg.scripts = {
    ...scripts,
    lint: 'eslint .',
    'lint:fix': 'eslint . --fix',
    typecheck: 'tsc -b --noEmit',
  }

  await writeJson(pkgPath, pkg)
}
