import { isCommandAvailable, runCommand } from './shell.js'
import { CreateReactStackError } from './errors.js'

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun'

const PACKAGE_MANAGERS: PackageManager[] = ['npm', 'pnpm', 'yarn', 'bun']

/**
 * Detect the package manager from the npm_config_user_agent env var
 * (set when the CLI is invoked via npm/pnpm/yarn/bun create).
 */
export function detectPackageManagerFromUserAgent(
  userAgent = process.env.npm_config_user_agent,
): PackageManager | null {
  if (!userAgent) return null

  if (userAgent.startsWith('pnpm')) return 'pnpm'
  if (userAgent.startsWith('yarn')) return 'yarn'
  if (userAgent.startsWith('bun')) return 'bun'
  if (userAgent.startsWith('npm')) return 'npm'

  return null
}

export async function isPackageManagerAvailable(
  pm: PackageManager,
): Promise<boolean> {
  return isCommandAvailable(pm)
}

export async function ensurePackageManagerAvailable(
  pm: PackageManager,
): Promise<void> {
  const available = await isPackageManagerAvailable(pm)
  if (!available) {
    throw new CreateReactStackError(
      `Package manager "${pm}" is not available on PATH. Install it and try again.`,
    )
  }
}

export function getCreateViteArgs(
  pm: PackageManager,
  projectName: string,
): { command: string; args: string[] } {
  switch (pm) {
    case 'npm':
      return {
        command: 'npm',
        args: ['create', 'vite@latest', projectName, '--', '--template', 'react-ts'],
      }
    case 'pnpm':
      return {
        command: 'pnpm',
        args: ['create', 'vite', projectName, '--template', 'react-ts'],
      }
    case 'yarn':
      return {
        command: 'yarn',
        args: ['create', 'vite', projectName, '--template', 'react-ts'],
      }
    case 'bun':
      return {
        command: 'bun',
        args: ['create', 'vite', projectName, '--template', 'react-ts'],
      }
  }
}

export function getInstallCommand(pm: PackageManager): {
  command: string
  args: string[]
} {
  switch (pm) {
    case 'npm':
      return { command: 'npm', args: ['install'] }
    case 'pnpm':
      return { command: 'pnpm', args: ['install'] }
    case 'yarn':
      return { command: 'yarn', args: ['install'] }
    case 'bun':
      return { command: 'bun', args: ['install'] }
  }
}

/**
 * Ensure a package specifier pins `@latest` unless a version/tag/range is already present.
 * Handles scoped packages like `@tanstack/react-query` and ranges like `eslint@^9`.
 */
export function withLatestTag(pkg: string): string {
  // Already has an explicit version, tag, or range after the package name.
  // Examples: react@19, @scope/pkg@1.2.3, eslint@^9, pkg@next
  if (pkg.startsWith('@')) {
    // @scope/name  OR  @scope/name@version
    const rest = pkg.slice(1)
    const slash = rest.indexOf('/')
    if (slash === -1) return `${pkg}@latest`
    const afterScope = rest.slice(slash + 1)
    if (afterScope.includes('@')) return pkg
    return `${pkg}@latest`
  }

  if (pkg.includes('@')) return pkg
  return `${pkg}@latest`
}

/**
 * Install packages at latest versions using the selected package manager.
 */
export async function installPackages(
  pm: PackageManager,
  packages: string[],
  options: { cwd: string; dev?: boolean },
): Promise<void> {
  if (packages.length === 0) return

  const { cwd, dev = false } = options
  const normalized = packages.map(withLatestTag)

  let command: string
  let args: string[]

  switch (pm) {
    case 'npm':
      command = 'npm'
      args = ['install', ...(dev ? ['-D'] : []), ...normalized]
      break
    case 'pnpm':
      command = 'pnpm'
      args = ['add', ...(dev ? ['-D'] : []), ...normalized]
      break
    case 'yarn':
      command = 'yarn'
      args = ['add', ...(dev ? ['-D'] : []), ...normalized]
      break
    case 'bun':
      command = 'bun'
      args = ['add', ...(dev ? ['-d'] : []), ...normalized]
      break
  }

  await runCommand(command, args, {
    cwd,
    description: `Failed to install packages with ${pm}`,
  })
}

/**
 * Run a package binary via the package manager (e.g. npx / pnpm dlx).
 */
export async function runPackageBinary(
  pm: PackageManager,
  binary: string,
  args: string[],
  options: { cwd: string; inherit?: boolean },
): Promise<void> {
  let command: string
  let fullArgs: string[]

  switch (pm) {
    case 'npm':
      command = 'npx'
      fullArgs = ['--yes', binary, ...args]
      break
    case 'pnpm':
      command = 'pnpm'
      fullArgs = ['dlx', binary, ...args]
      break
    case 'yarn':
      command = 'yarn'
      fullArgs = ['dlx', binary, ...args]
      break
    case 'bun':
      command = 'bunx'
      fullArgs = ['--bun', binary, ...args]
      break
  }

  await runCommand(command, fullArgs, {
    cwd: options.cwd,
    inherit: options.inherit,
    description: `Failed to run ${binary}`,
  })
}

export function getDevScript(pm: PackageManager): string {
  switch (pm) {
    case 'npm':
      return 'npm run dev'
    case 'pnpm':
      return 'pnpm dev'
    case 'yarn':
      return 'yarn dev'
    case 'bun':
      return 'bun run dev'
  }
}

export function getRunScript(pm: PackageManager, script: string): string {
  switch (pm) {
    case 'npm':
      return `npm run ${script}`
    case 'pnpm':
      return `pnpm ${script}`
    case 'yarn':
      return `yarn ${script}`
    case 'bun':
      return `bun run ${script}`
  }
}

export { PACKAGE_MANAGERS }
