import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { writeFile, pathExists, readJson, writeJson } from '../utils/files.js'
import {
  prettierRcTemplate,
  prettierIgnoreTemplate,
} from '../templates/files.js'

/**
 * Step 9 — Prettier config + format script.
 */
export const setupPrettierTask = defineTask({
  id: 'setup-prettier',
  title: 'Setup Prettier',
  async run(ctx) {
    const { projectDir } = ctx

    await writeFile(path.join(projectDir, '.prettierrc'), prettierRcTemplate())
    await writeFile(
      path.join(projectDir, '.prettierignore'),
      prettierIgnoreTemplate(),
    )

    const pkgPath = path.join(projectDir, 'package.json')
    if (await pathExists(pkgPath)) {
      const pkg = await readJson<Record<string, unknown>>(pkgPath)
      const scripts = (pkg.scripts as Record<string, string> | undefined) ?? {}

      pkg.scripts = {
        ...scripts,
        format: 'prettier --write .',
        'format:check': 'prettier --check .',
      }

      await writeJson(pkgPath, pkg)
    }
  },
})
