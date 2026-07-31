import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { resolveProjectBasename } from '../core/context.js'
import {
  pathExists,
  readFile,
  writeFile,
  readJson,
  writeJson,
} from '../utils/files.js'

/**
 * Final polish — ensure index.html, package name, and leftover Vite files are clean.
 */
export const finalizeProjectTask = defineTask({
  id: 'finalize',
  title: 'Finalize project',
  async run(ctx) {
    const { projectDir, options } = ctx
    const displayName =
      (ctx.meta.packageName as string | undefined) ??
      resolveProjectBasename(options.projectName)

    const pkgPath = path.join(projectDir, 'package.json')
    if (await pathExists(pkgPath)) {
      const pkg = await readJson<Record<string, unknown>>(pkgPath)
      pkg.name = displayName
      await writeJson(pkgPath, pkg)
    }

    const indexHtmlPath = path.join(projectDir, 'index.html')
    if (await pathExists(indexHtmlPath)) {
      let html = await readFile(indexHtmlPath)
      html = html.replace(
        /<script type="module" src="\/src\/main\.tsx"><\/script>/,
        '<script type="module" src="/src/main.tsx"></script>',
      )
      html = html.replace(/<title>.*?<\/title>/, `<title>${displayName}</title>`)
      await writeFile(indexHtmlPath, html)
    }
  },
})
