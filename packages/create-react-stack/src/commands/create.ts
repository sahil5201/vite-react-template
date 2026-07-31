import * as p from '@clack/prompts'
import pc from 'picocolors'
import { createTaskContext } from '../core/context.js'
import { TaskPipeline } from '../core/pipeline.js'
import { resolvePluginTasks } from '../core/plugins.js'
import type { CreateOptions } from '../core/types.js'
import { getDefaultTasks } from '../tasks/index.js'
import { collectOptions, type CliFlags } from '../utils/prompts.js'
import { formatError } from '../utils/errors.js'
import { logger } from '../utils/logger.js'
import { getDevScript } from '../utils/packageManager.js'

/**
 * Main `create` command orchestration.
 */
export async function createCommand(flags: CliFlags): Promise<void> {
  let options: CreateOptions

  try {
    options = await collectOptions(flags)
  } catch (error) {
    logger.error(formatError(error))
    process.exitCode = 1
    return
  }

  const ctx = createTaskContext(options)
  const pipeline = new TaskPipeline()

  pipeline.registerMany(getDefaultTasks())
  pipeline.registerMany(
    resolvePluginTasks({
      shadcn: options.shadcn,
      husky: options.husky,
      git: options.git,
    }),
  )

  const s = p.spinner()
  s.start('Scaffolding your React stack…')

  try {
    // Pipeline manages its own ora spinners per task; stop clack spinner first.
    s.stop('Starting scaffold pipeline')
    await pipeline.run(ctx)
  } catch (error) {
    s.stop('Scaffold failed')
    logger.blank()
    logger.error(formatError(error))
    logger.blank()
    logger.dim('Rollback guidance:')
    logger.dim(
      `  Remove the generated directory if it is incomplete: rm -rf ${options.targetDir}`,
    )
    logger.dim('  Then re-run create-react-stack with the same options.')
    process.exitCode = 1
    return
  }

  if (ctx.warnings.length > 0) {
    logger.blank()
    for (const warning of ctx.warnings) {
      logger.warn(warning)
    }
  }

  const cdPath =
    options.projectName === '.' || options.projectName === './'
      ? '.'
      : options.projectName.includes('/') || options.projectName.includes('\\')
        ? options.targetDir
        : options.projectName

  p.outro(
    [
      pc.green('Project ready!'),
      '',
      cdPath !== '.' ? `  cd ${cdPath}` : null,
      options.install
        ? `  ${getDevScript(options.packageManager)}`
        : `  ${options.packageManager === 'yarn' ? 'yarn' : options.packageManager === 'pnpm' ? 'pnpm install' : options.packageManager === 'bun' ? 'bun install' : 'npm install'}`,
      options.install ? null : `  ${getDevScript(options.packageManager)}`,
      '',
      pc.dim('Happy hacking.'),
    ]
      .filter(Boolean)
      .join('\n'),
  )
}
