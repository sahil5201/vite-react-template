import path from 'node:path'
import { defineTask } from '../core/pipeline.js'
import { writeFile } from '../utils/files.js'
import { viteConfigTemplate, indexCssTemplate } from '../templates/files.js'

/**
 * Step 3 — configure Tailwind CSS v4 via the Vite plugin.
 */
export const configureTailwindTask = defineTask({
  id: 'configure-tailwind',
  title: 'Configure Tailwind CSS',
  async run(ctx) {
    const { projectDir } = ctx

    await writeFile(
      path.join(projectDir, 'vite.config.ts'),
      viteConfigTemplate(),
    )

    await writeFile(
      path.join(projectDir, 'src/styles/index.css'),
      indexCssTemplate(),
    )
  },
})
