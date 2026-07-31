import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { writeFile, pathExists, readJson, writeJson } from '../utils/files.js'
import { runCommand } from '../utils/shell.js'

/**
 * Step 10 — Husky + lint-staged pre-commit hook.
 */
export const setupHuskyTask = defineTask({
  id: 'setup-husky',
  title: 'Setup Husky and lint-staged',
  shouldRun: (ctx) => ctx.options.husky && ctx.options.install,
  async run(ctx) {
    const { projectDir, options } = ctx
    const { packageManager } = options

    // Prepare package.json prepare script + lint-staged config first.
    await patchPackageJson(projectDir)

    try {
      await runCommand('npx', ['husky', 'init'], {
        cwd: projectDir,
        description: 'Failed to initialize Husky',
      })
    } catch {
      // Manual fallback: create .husky/pre-commit ourselves.
      ctx.warnings.push(
        'husky init failed; writing .husky/pre-commit manually.',
      )
    }

    const preCommitPath = path.join(projectDir, '.husky/pre-commit')
    const lintStagedCmd =
      packageManager === 'npm'
        ? 'npx lint-staged'
        : packageManager === 'pnpm'
          ? 'pnpm exec lint-staged'
          : packageManager === 'yarn'
            ? 'yarn lint-staged'
            : 'bunx lint-staged'

    await writeFile(
      preCommitPath,
      `#!/usr/bin/env sh
. "$(dirname -- "$0")/_/husky.sh"

${lintStagedCmd}
`,
    )

    // Make executable on POSIX.
    try {
      await runCommand('chmod', ['+x', preCommitPath], { cwd: projectDir })
    } catch {
      // Windows — ignore.
    }

    // Prefer a more complete pre-commit when husky.sh helper is missing (husky v9+).
    // Husky v9 uses a simpler hook format without husky.sh.
    const huskySh = path.join(projectDir, '.husky/_/husky.sh')
    if (!(await pathExists(huskySh))) {
      await writeFile(
        preCommitPath,
        `${lintStagedCmd}
`,
      )
    }
  },
})

async function patchPackageJson(projectDir: string): Promise<void> {
  const pkgPath = path.join(projectDir, 'package.json')
  if (!(await pathExists(pkgPath))) return

  const pkg = await readJson<Record<string, unknown>>(pkgPath)
  const scripts = (pkg.scripts as Record<string, string> | undefined) ?? {}

  pkg.scripts = {
    ...scripts,
    prepare: 'husky',
  }

  pkg['lint-staged'] = {
    '*.{js,jsx,ts,tsx}': ['eslint --fix', 'prettier --write'],
    '*.{json,md,css,html,yml,yaml}': ['prettier --write'],
  }

  await writeJson(pkgPath, pkg)
}
