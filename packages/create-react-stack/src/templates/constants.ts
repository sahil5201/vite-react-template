/** Feature-oriented directories created under `src/`. */
export const SRC_DIRECTORIES = [
  'api',
  'assets',
  'components',
  'components/ui',
  'config',
  'constants',
  'features',
  'hooks',
  'layouts',
  'lib',
  'providers',
  'routes',
  'services',
  'store',
  'styles',
  'types',
  'utils',
] as const

export const RUNTIME_DEPENDENCIES = [
  '@tanstack/react-router',
  '@tanstack/react-query',
  '@tanstack/react-query-devtools',
  'axios',
  'tailwindcss',
  '@tailwindcss/vite',
  'lucide-react',
  'clsx',
  'class-variance-authority',
  'tailwind-merge',
] as const

/**
 * DX packages installed at latest compatible versions.
 * ESLint is pinned to v9 so peer deps stay resolvable with the current plugin ecosystem.
 */
export const DEV_DEPENDENCIES = [
  'eslint@^9',
  '@eslint/js@^9',
  'typescript-eslint',
  'eslint-plugin-react-hooks',
  'eslint-plugin-react-refresh',
  'globals',
  'prettier',
  'eslint-config-prettier',
  '@types/node',
] as const

/** Optional — only when Husky is enabled. */
export const HUSKY_DEPENDENCIES = ['husky', 'lint-staged'] as const
