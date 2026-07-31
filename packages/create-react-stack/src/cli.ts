import { Command } from 'commander'
import { createCommand } from './commands/create.js'
import type { PackageManager } from './utils/packageManager.js'
import { formatError } from './utils/errors.js'
import { logger } from './utils/logger.js'

const PACKAGE_MANAGERS = ['npm', 'pnpm', 'yarn', 'bun'] as const

function parsePackageManager(value: string): PackageManager {
  if (!(PACKAGE_MANAGERS as readonly string[]).includes(value)) {
    throw new Error(
      `Invalid package manager "${value}". Expected one of: ${PACKAGE_MANAGERS.join(', ')}`,
    )
  }
  return value as PackageManager
}

/**
 * Tri-state flag parser: `--foo` → true, `--no-foo` → false, omitted → undefined.
 * Keeps interactive prompts available when the user does not pass a flag.
 */
function triStateFlag(argv: string[], name: string): boolean | undefined {
  if (argv.includes(`--${name}`)) return true
  if (argv.includes(`--no-${name}`)) return false
  return undefined
}

async function main(): Promise<void> {
  const program = new Command()

  program
    .name('create-react-stack')
    .description(
      'Scaffold a modern React + Vite app with TanStack Router, Query, Tailwind, and shadcn/ui',
    )
    .version('0.1.0')
    .argument('[project-name]', 'Name of the project directory')
    .option(
      '-p, --package-manager <pm>',
      'Package manager to use (npm, pnpm, yarn, bun)',
      parsePackageManager,
    )
    .option('--git', 'Initialize a git repository')
    .option('--no-git', 'Skip git initialization')
    .option('--install', 'Install dependencies')
    .option('--no-install', 'Skip dependency installation')
    .option('--shadcn', 'Initialize shadcn/ui')
    .option('--no-shadcn', 'Skip shadcn/ui initialization')
    .option('--husky', 'Initialize Husky + lint-staged')
    .option('--no-husky', 'Skip Husky initialization')
    .option('-y, --yes', 'Skip prompts and use defaults', false)
    .action(async (projectName: string | undefined, opts) => {
      const argv = process.argv

      await createCommand({
        projectName,
        packageManager: opts.packageManager as PackageManager | undefined,
        git: triStateFlag(argv, 'git'),
        install: triStateFlag(argv, 'install'),
        shadcn: triStateFlag(argv, 'shadcn'),
        husky: triStateFlag(argv, 'husky'),
        yes: Boolean(opts.yes),
      })
    })

  program.configureOutput({
    writeErr: (str) => logger.error(str.trim()),
  })

  try {
    await program.parseAsync(process.argv)
  } catch (error) {
    logger.error(formatError(error))
    process.exitCode = 1
  }
}

main()
