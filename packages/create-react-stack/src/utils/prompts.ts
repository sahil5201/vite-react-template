import * as p from '@clack/prompts'
import pc from 'picocolors'
import type { CreateOptions } from '../core/types.js'
import { resolveTargetDir } from '../core/context.js'
import {
  PACKAGE_MANAGERS,
  detectPackageManagerFromUserAgent,
  type PackageManager,
} from './packageManager.js'
import { CreateReactStackError } from './errors.js'

export interface CliFlags {
  projectName?: string
  packageManager?: PackageManager
  git?: boolean
  install?: boolean
  shadcn?: boolean
  husky?: boolean
  yes?: boolean
}

function validateProjectName(name: string): string | undefined {
  const trimmed = name.trim()
  if (!trimmed) return 'Project name is required.'

  // Allow `.` for scaffolding into the current directory.
  if (trimmed === '.' || trimmed === './') return undefined

  const base = trimmed.split(/[/\\]/).filter(Boolean).pop() ?? trimmed
  if (!/^[a-zA-Z0-9._-]+$/.test(base)) {
    return 'Use only letters, numbers, dots, underscores, and hyphens in the project name.'
  }
  return undefined
}

/**
 * Merge CLI flags with interactive prompts into a complete CreateOptions.
 */
export async function collectOptions(flags: CliFlags): Promise<CreateOptions> {
  const detectedPm = detectPackageManagerFromUserAgent()
  const useDefaults = Boolean(flags.yes)

  p.intro(pc.bgCyan(pc.black(' create-react-stack ')))

  let projectName = flags.projectName

  if (!projectName) {
    if (useDefaults) {
      throw new CreateReactStackError(
        'Project name is required when using --yes. Pass it as an argument.',
      )
    }

    const result = await p.text({
      message: 'Project name?',
      placeholder: 'my-app',
      validate: validateProjectName,
    })

    if (p.isCancel(result)) {
      p.cancel('Scaffold cancelled.')
      process.exit(0)
    }

    projectName = result.trim()
  } else {
    const error = validateProjectName(projectName)
    if (error) {
      throw new CreateReactStackError(error)
    }
  }

  let packageManager = flags.packageManager

  if (!packageManager) {
    if (useDefaults) {
      packageManager = detectedPm ?? 'npm'
    } else {
      const result = await p.select({
        message: 'Package manager?',
        options: PACKAGE_MANAGERS.map((pm) => ({
          value: pm,
          label: pm,
          hint: detectedPm === pm ? 'detected' : undefined,
        })),
        initialValue: detectedPm ?? 'npm',
      })

      if (p.isCancel(result)) {
        p.cancel('Scaffold cancelled.')
        process.exit(0)
      }

      packageManager = result as PackageManager
    }
  }

  async function askConfirm(
    message: string,
    flagValue: boolean | undefined,
    defaultValue: boolean,
  ): Promise<boolean> {
    if (flagValue !== undefined) return flagValue
    if (useDefaults) return defaultValue

    const result = await p.confirm({
      message,
      initialValue: defaultValue,
    })

    if (p.isCancel(result)) {
      p.cancel('Scaffold cancelled.')
      process.exit(0)
    }

    return result
  }

  const git = await askConfirm('Use Git?', flags.git, true)
  const install = await askConfirm('Install dependencies?', flags.install, true)
  const shadcn = await askConfirm('Initialize shadcn/ui?', flags.shadcn, true)
  const husky = await askConfirm('Initialize Husky?', flags.husky, true)

  const targetDir = resolveTargetDir(projectName)

  return {
    projectName,
    packageManager,
    git,
    install,
    shadcn,
    husky,
    targetDir,
    yes: useDefaults,
  }
}
