import { execa, type Options as ExecaOptions } from 'execa'
import { CreateReactStackError } from './errors.js'

export interface RunCommandOptions extends ExecaOptions {
  /** Human-readable description used in error messages. */
  description?: string
  /** When true, inherit stdio (useful for interactive child CLIs). */
  inherit?: boolean
}

/**
 * Run a shell command with consistent error wrapping.
 */
export async function runCommand(
  file: string,
  args: string[] = [],
  options: RunCommandOptions = {},
): Promise<{ stdout: string; stderr: string }> {
  const { description, inherit, ...execaOptions } = options

  try {
    const result = await execa(file, args, {
      ...execaOptions,
      ...(inherit
        ? { stdio: 'inherit' as const }
        : { stdout: 'pipe' as const, stderr: 'pipe' as const }),
    })

    return {
      stdout: typeof result.stdout === 'string' ? result.stdout : '',
      stderr: typeof result.stderr === 'string' ? result.stderr : '',
    }
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : `Command failed: ${file} ${args.join(' ')}`

    throw new CreateReactStackError(
      description
        ? `${description}\n${message}`
        : message,
      { cause: error },
    )
  }
}

/**
 * Check whether a binary is available on PATH.
 */
export async function isCommandAvailable(command: string): Promise<boolean> {
  try {
    await execa(command, ['--version'], {
      stdout: 'pipe',
      stderr: 'pipe',
    })
    return true
  } catch {
    try {
      await execa('which', [command], { stdout: 'pipe', stderr: 'pipe' })
      return true
    } catch {
      return false
    }
  }
}
