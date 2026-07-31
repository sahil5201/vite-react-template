import path from 'node:path'
import fs from 'fs-extra'
import { CreateReactStackError } from './errors.js'

export async function ensureDir(dir: string): Promise<void> {
  await fs.ensureDir(dir)
}

export async function pathExists(target: string): Promise<boolean> {
  return fs.pathExists(target)
}

export async function writeFile(
  filePath: string,
  contents: string,
): Promise<void> {
  await fs.ensureDir(path.dirname(filePath))
  await fs.writeFile(filePath, contents, 'utf8')
}

export async function readFile(filePath: string): Promise<string> {
  return fs.readFile(filePath, 'utf8')
}

/**
 * Strip line and block comments for JSONC files (e.g. Vite tsconfig).
 */
function stripJsonComments(input: string): string {
  let result = ''
  let inString = false
  let escaped = false
  let i = 0

  while (i < input.length) {
    const char = input[i]
    const next = input[i + 1]

    if (inString) {
      result += char
      if (escaped) {
        escaped = false
      } else if (char === '\\') {
        escaped = true
      } else if (char === '"') {
        inString = false
      }
      i += 1
      continue
    }

    if (char === '"') {
      inString = true
      result += char
      i += 1
      continue
    }

    if (char === '/' && next === '/') {
      i += 2
      while (i < input.length && input[i] !== '\n') i += 1
      continue
    }

    if (char === '/' && next === '*') {
      i += 2
      while (i < input.length && !(input[i] === '*' && input[i + 1] === '/')) {
        i += 1
      }
      i += 2
      continue
    }

    result += char
    i += 1
  }

  return result
}

export async function readJson<T = unknown>(filePath: string): Promise<T> {
  const raw = await fs.readFile(filePath, 'utf8')
  return JSON.parse(stripJsonComments(raw)) as T
}

export async function writeJson(
  filePath: string,
  data: unknown,
  spaces = 2,
): Promise<void> {
  await fs.ensureDir(path.dirname(filePath))
  await fs.writeJson(filePath, data, { spaces })
}

export async function assertEmptyOrMissingDir(
  dir: string,
  projectName: string,
): Promise<void> {
  const exists = await pathExists(dir)
  if (!exists) return

  const entries = await fs.readdir(dir)
  // Allow empty dirs and dirs that only contain .git (common when scaffolding into .)
  const meaningful = entries.filter((e) => e !== '.git' && e !== '.DS_Store')
  if (meaningful.length > 0) {
    throw new CreateReactStackError(
      `Target directory "${projectName}" is not empty (${dir}). Choose a different name or remove existing files.`,
    )
  }
}

export async function createDirectories(
  root: string,
  relativeDirs: string[],
): Promise<void> {
  await Promise.all(
    relativeDirs.map((dir) => fs.ensureDir(path.join(root, dir))),
  )
}

/**
 * Write a `.gitkeep` so empty feature folders survive git.
 */
export async function writeGitkeep(dir: string): Promise<void> {
  await writeFile(path.join(dir, '.gitkeep'), '')
}
