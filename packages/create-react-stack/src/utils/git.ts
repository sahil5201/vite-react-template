import { runCommand, isCommandAvailable } from './shell.js'
import { CreateReactStackError } from './errors.js'

export async function isGitAvailable(): Promise<boolean> {
  return isCommandAvailable('git')
}

export async function initGitRepo(cwd: string): Promise<void> {
  const available = await isGitAvailable()
  if (!available) {
    throw new CreateReactStackError(
      'Git is not available on PATH. Install Git or re-run with --no-git.',
    )
  }

  await runCommand('git', ['init'], {
    cwd,
    description: 'Failed to initialize git repository',
  })
}

export async function createInitialCommit(cwd: string): Promise<void> {
  await runCommand('git', ['add', '-A'], {
    cwd,
    description: 'Failed to stage files for initial commit',
  })

  await runCommand(
    'git',
    [
      'commit',
      '-m',
      'Initial commit from create-react-stack',
      '--no-verify',
    ],
    {
      cwd,
      description: 'Failed to create initial commit',
      env: {
        ...process.env,
        // Avoid failing when user.name / user.email are unset in CI sandboxes.
        GIT_AUTHOR_NAME: process.env.GIT_AUTHOR_NAME ?? 'create-react-stack',
        GIT_AUTHOR_EMAIL:
          process.env.GIT_AUTHOR_EMAIL ?? 'create-react-stack@localhost',
        GIT_COMMITTER_NAME:
          process.env.GIT_COMMITTER_NAME ?? 'create-react-stack',
        GIT_COMMITTER_EMAIL:
          process.env.GIT_COMMITTER_EMAIL ?? 'create-react-stack@localhost',
      },
    },
  )
}

export async function isInsideGitRepo(cwd: string): Promise<boolean> {
  try {
    const { stdout } = await runCommand(
      'git',
      ['rev-parse', '--is-inside-work-tree'],
      { cwd },
    )
    return stdout.trim() === 'true'
  } catch {
    return false
  }
}
