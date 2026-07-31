import { defineTask } from '../core/pipeline.js'
import {
  DEV_DEPENDENCIES,
  HUSKY_DEPENDENCIES,
  RUNTIME_DEPENDENCIES,
} from '../templates/constants.js'
import {
  getInstallCommand,
  installPackages,
  withLatestTag,
} from '../utils/packageManager.js'
import { runCommand } from '../utils/shell.js'

/**
 * Step 2 — install latest stable runtime + DX dependencies.
 */
export const installDependenciesTask = defineTask({
  id: 'install-deps',
  title: 'Install latest dependencies',
  shouldRun: (ctx) => ctx.options.install,
  async run(ctx) {
    const { packageManager, husky } = ctx.options
    const cwd = ctx.projectDir

    const install = getInstallCommand(packageManager)
    await runCommand(install.command, install.args, {
      cwd,
      description: 'Failed to install base Vite dependencies',
    })

    await installPackages(packageManager, [...RUNTIME_DEPENDENCIES], {
      cwd,
      dev: false,
    })

    const devDeps = [
      ...DEV_DEPENDENCIES,
      ...(husky ? [...HUSKY_DEPENDENCIES] : []),
    ]

    try {
      await installPackages(packageManager, devDeps, {
        cwd,
        dev: true,
      })
    } catch (error) {
      if (packageManager !== 'npm') {
        throw error
      }

      // npm can fail on optional peer mismatches across ESLint majors.
      await runCommand(
        'npm',
        [
          'install',
          '-D',
          '--legacy-peer-deps',
          ...devDeps.map(withLatestTag),
        ],
        {
          cwd,
          description: 'Failed to install dev dependencies',
        },
      )

      ctx.warnings.push(
        'Installed ESLint tooling with --legacy-peer-deps due to peer dependency conflicts.',
      )
    }
  },
})
