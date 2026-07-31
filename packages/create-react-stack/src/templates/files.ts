export function axiosTemplate(): string {
  return `import axios from 'axios'
import { env } from '@/config/env'

export const api = axios.create({
  baseURL: env.API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Central place to normalize API errors for the UI layer.
    return Promise.reject(error)
  },
)
`
}

export function queryClientTemplate(): string {
  return `import { QueryClient } from '@tanstack/react-query'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})
`
}

export function utilsTemplate(): string {
  return `import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
`
}

export function envTemplate(): string {
  return `/**
 * Client-side environment configuration.
 * Vite only exposes variables prefixed with \`VITE_\`.
 */
export const env = {
  APP_NAME: import.meta.env.VITE_APP_NAME ?? 'React Stack App',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  DEV: import.meta.env.DEV,
  PROD: import.meta.env.PROD,
  MODE: import.meta.env.MODE,
} as const
`
}

export function appProviderTemplate(): string {
  return `import { type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { queryClient } from '@/lib/query-client'
import { env } from '@/config/env'

interface AppProviderProps {
  children: ReactNode
}

export function AppProvider({ children }: AppProviderProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {env.DEV ? <ReactQueryDevtools initialIsOpen={false} /> : null}
    </QueryClientProvider>
  )
}
`
}

export function homePageTemplate(options: { withShadcn: boolean }): string {
  if (options.withShadcn) {
    return `import { Button } from '@/components/ui/button'
import { env } from '@/config/env'

export function HomePage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background px-6 text-foreground">
      <div className="mx-auto max-w-xl text-center">
        <p className="mb-2 text-sm font-medium tracking-wide text-muted-foreground uppercase">
          {env.APP_NAME}
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Your React stack is ready
        </h1>
        <p className="mt-4 text-base text-muted-foreground text-pretty">
          Vite, TanStack Router, TanStack Query, Tailwind CSS, and shadcn/ui —
          wired up with sensible defaults so you can start building features.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <a
            href="https://tanstack.com/router"
            target="_blank"
            rel="noreferrer"
          >
            Explore TanStack Router
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href="https://ui.shadcn.com" target="_blank" rel="noreferrer">
            Browse shadcn/ui
          </a>
        </Button>
      </div>
    </main>
  )
}
`
  }

  return `import { env } from '@/config/env'

export function HomePage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-slate-50 px-6 text-slate-900">
      <div className="mx-auto max-w-xl text-center">
        <p className="mb-2 text-sm font-medium tracking-wide text-slate-500 uppercase">
          {env.APP_NAME}
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          Your React stack is ready
        </h1>
        <p className="mt-4 text-base text-slate-600 text-pretty">
          Vite, TanStack Router, TanStack Query, and Tailwind CSS — wired up
          with sensible defaults so you can start building features.
        </p>
      </div>
    </main>
  )
}
`
}

export function routerIndexTemplate(): string {
  return `import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { AppProvider } from '@/providers/AppProvider'
import { HomePage } from '@/features/home/HomePage'

function RootLayout() {
  return (
    <AppProvider>
      <Outlet />
    </AppProvider>
  )
}

const rootRoute = createRootRoute({
  component: RootLayout,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
})

const routeTree = rootRoute.addChildren([indexRoute])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
`
}

export function mainTsxTemplate(): string {
  return `import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { router } from '@/routes/index'
import '@/styles/index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
`
}

export function indexCssTemplate(): string {
  return `@import "tailwindcss";

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
}

:root {
  --radius: 0.5rem;
  --background: oklch(0.985 0.002 247);
  --foreground: oklch(0.21 0.02 255);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.21 0.02 255);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.21 0.02 255);
  --primary: oklch(0.45 0.12 255);
  --primary-foreground: oklch(0.99 0.002 247);
  --secondary: oklch(0.96 0.01 247);
  --secondary-foreground: oklch(0.28 0.03 255);
  --muted: oklch(0.96 0.01 247);
  --muted-foreground: oklch(0.5 0.02 255);
  --accent: oklch(0.96 0.01 247);
  --accent-foreground: oklch(0.28 0.03 255);
  --destructive: oklch(0.58 0.22 27);
  --border: oklch(0.9 0.01 247);
  --input: oklch(0.9 0.01 247);
  --ring: oklch(0.55 0.12 255);
}

.dark {
  --background: oklch(0.16 0.02 255);
  --foreground: oklch(0.98 0.005 247);
  --card: oklch(0.2 0.02 255);
  --card-foreground: oklch(0.98 0.005 247);
  --popover: oklch(0.2 0.02 255);
  --popover-foreground: oklch(0.98 0.005 247);
  --primary: oklch(0.72 0.12 255);
  --primary-foreground: oklch(0.2 0.03 255);
  --secondary: oklch(0.26 0.02 255);
  --secondary-foreground: oklch(0.98 0.005 247);
  --muted: oklch(0.26 0.02 255);
  --muted-foreground: oklch(0.7 0.02 255);
  --accent: oklch(0.26 0.02 255);
  --accent-foreground: oklch(0.98 0.005 247);
  --destructive: oklch(0.65 0.2 25);
  --border: oklch(1 0 0 / 12%);
  --input: oklch(1 0 0 / 15%);
  --ring: oklch(0.6 0.12 255);
}

@layer base {
  * {
    @apply border-border;
  }

  body {
    @apply min-h-svh bg-background text-foreground antialiased;
    margin: 0;
    font-family:
      "Segoe UI",
      ui-sans-serif,
      system-ui,
      -apple-system,
      sans-serif;
  }
}
`
}

export function envExampleTemplate(projectName: string): string {
  return `VITE_APP_NAME=${projectName}
VITE_API_BASE_URL=/api
`
}

export function editorConfigTemplate(): string {
  return `root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
indent_style = space
indent_size = 2
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
`
}

export function prettierRcTemplate(): string {
  return `{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 80,
  "tabWidth": 2,
  "arrowParens": "always"
}
`
}

export function prettierIgnoreTemplate(): string {
  return `dist
build
coverage
node_modules
pnpm-lock.yaml
package-lock.json
yarn.lock
bun.lock
bun.lockb
`
}

export function eslintConfigTemplate(): string {
  return `import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import eslintConfigPrettier from 'eslint-config-prettier'

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': [
        'warn',
        { allowConstantExport: true },
      ],
    },
  },
  {
    files: ['src/components/ui/**/*.{ts,tsx}', 'src/routes/**/*.{ts,tsx}'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
  eslintConfigPrettier,
)
`
}

export function gitignoreTemplate(): string {
  return `# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Editor
.vscode/*
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?

# Env
.env
.env.*
!.env.example

# Test / coverage
coverage
`
}

export function viteConfigTemplate(): string {
  return `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
`
}

export function shadcnComponentsJsonTemplate(): string {
  return `{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/styles/index.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
`
}

export function readmeTemplate(options: {
  projectName: string
  packageManager: string
  withShadcn: boolean
  withHusky: boolean
  devScript: string
}): string {
  const { projectName, packageManager, withShadcn, withHusky, devScript } =
    options

  const run =
    packageManager === 'npm'
      ? 'npm run'
      : packageManager === 'yarn'
        ? 'yarn'
        : packageManager === 'bun'
          ? 'bun run'
          : 'pnpm'

  return `# ${projectName}

Scaffolded with [create-react-stack](https://github.com/).

## Tech stack

- **Vite** + **React** + **TypeScript**
- **TanStack Router** — type-safe routing
- **TanStack Query** — async state / caching
- **Axios** — HTTP client
- **Tailwind CSS** — utility-first styling
${withShadcn ? '- **shadcn/ui** + **Lucide React** — accessible UI primitives\n' : ''}- **ESLint** + **Prettier**${withHusky ? ' + **Husky** + **lint-staged**' : ''}

## Getting started

\`\`\`bash
${devScript}
\`\`\`

Open the URL printed in the terminal (usually \`http://localhost:5173\`).

## Scripts

| Script | Description |
| --- | --- |
| \`${run} dev\` | Start the Vite dev server |
| \`${run} build\` | Type-check and build for production |
| \`${run} preview\` | Preview the production build |
| \`${run} lint\` | Run ESLint |
| \`${run} format\` | Format with Prettier |
| \`${run} typecheck\` | Run TypeScript without emitting |

## Folder structure

\`\`\`text
src/
├── api/            # API modules / endpoint helpers
├── assets/         # Static assets
├── components/     # Shared UI components
│   └── ui/         # Primitives (e.g. shadcn)
├── config/         # App configuration (env, etc.)
├── constants/      # Shared constants
├── features/       # Feature-oriented modules
├── hooks/          # Shared React hooks
├── layouts/        # Layout components
├── lib/            # Library wrappers (axios, query client, utils)
├── providers/      # React context providers
├── routes/         # TanStack Router routes
├── services/       # Domain services
├── store/          # Client state (if needed)
├── styles/         # Global styles
├── types/          # Shared TypeScript types
└── utils/          # Pure helpers
\`\`\`

## Path alias

\`@/*\` resolves to \`src/*\`.

## Environment

Copy \`.env.example\` to \`.env\` and adjust values as needed:

\`\`\`bash
cp .env.example .env
\`\`\`
`
}
