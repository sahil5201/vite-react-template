import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { SRC_DIRECTORIES } from '../templates/constants.js'
import {
  createDirectories,
  writeGitkeep,
  writeFile,
} from '../utils/files.js'
import {
  axiosTemplate,
  queryClientTemplate,
  utilsTemplate,
  envTemplate,
  appProviderTemplate,
  homePageTemplate,
  routerIndexTemplate,
  mainTsxTemplate,
  envExampleTemplate,
  editorConfigTemplate,
} from '../templates/files.js'

/**
 * Steps 5–6 — feature-oriented folders + boilerplate source files.
 */
export const generateStructureTask = defineTask({
  id: 'generate-structure',
  title: 'Generate folder structure and boilerplate',
  async run(ctx) {
    const { projectDir, options } = ctx
    const srcRoot = path.join(projectDir, 'src')

    await createDirectories(
      srcRoot,
      SRC_DIRECTORIES.map((dir) => dir),
    )

    // Keep empty dirs in git.
    const keepDirs = SRC_DIRECTORIES.filter(
      (dir) =>
        ![
          'components',
          'components/ui',
          'config',
          'lib',
          'providers',
          'routes',
          'styles',
          'features',
        ].includes(dir),
    )

    for (const dir of keepDirs) {
      await writeGitkeep(path.join(srcRoot, dir))
    }

    await writeFile(path.join(srcRoot, 'lib/axios.ts'), axiosTemplate())
    await writeFile(
      path.join(srcRoot, 'lib/query-client.ts'),
      queryClientTemplate(),
    )
    await writeFile(path.join(srcRoot, 'lib/utils.ts'), utilsTemplate())
    await writeFile(path.join(srcRoot, 'config/env.ts'), envTemplate())
    await writeFile(
      path.join(srcRoot, 'providers/AppProvider.tsx'),
      appProviderTemplate(),
    )
    await writeFile(
      path.join(srcRoot, 'routes/index.tsx'),
      routerIndexTemplate(),
    )
    await writeFile(
      path.join(srcRoot, 'features/home/HomePage.tsx'),
      homePageTemplate({ withShadcn: options.shadcn }),
    )
    await writeFile(path.join(srcRoot, 'main.tsx'), mainTsxTemplate())

    const packageName =
      (ctx.meta.packageName as string | undefined) ?? options.projectName

    await writeFile(
      path.join(projectDir, '.env.example'),
      envExampleTemplate(packageName),
    )
    await writeFile(
      path.join(projectDir, '.editorconfig'),
      editorConfigTemplate(),
    )

    // Remove default Vite boilerplate that conflicts with our entrypoints.
    await removeIfExists(path.join(srcRoot, 'App.tsx'))
    await removeIfExists(path.join(srcRoot, 'App.css'))
    await removeIfExists(path.join(srcRoot, 'index.css'))
    await removeIfExists(path.join(srcRoot, 'assets/react.svg'))
  },
})

async function removeIfExists(filePath: string): Promise<void> {
  const fs = await import('fs-extra')
  if (await fs.pathExists(filePath)) {
    await fs.remove(filePath)
  }
}
