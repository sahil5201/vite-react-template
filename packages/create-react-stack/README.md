# create-react-stack

Scaffold a modern React application with opinionated, production-ready defaults.

Always installs the **latest stable** versions of dependencies — no locked template copy.

## Quick start

```bash
npx create-react-stack@latest my-app
```

Or with your preferred package manager:

```bash
npm create react-stack@latest my-app
pnpm create react-stack my-app
yarn create react-stack my-app
bun create react-stack my-app
```

## What you get

| Concern | Choice |
| --- | --- |
| Bundler | Vite |
| UI | React + TypeScript |
| Routing | TanStack Router |
| Data | TanStack Query + Axios |
| Styling | Tailwind CSS + shadcn/ui + Lucide |
| DX | ESLint, Prettier, Husky, lint-staged, EditorConfig |

## Interactive mode

```bash
create-react-stack
```

Prompts for project name, package manager, Git, dependency install, shadcn/ui, and Husky.

## Non-interactive flags

```bash
create-react-stack my-app \
  --package-manager pnpm \
  --git \
  --install \
  --shadcn \
  --husky \
  --yes
```

| Flag | Description |
| --- | --- |
| `-p, --package-manager` | `npm` \| `pnpm` \| `yarn` \| `bun` |
| `--git` / `--no-git` | Initialize a Git repo |
| `--install` / `--no-install` | Install dependencies |
| `--shadcn` / `--no-shadcn` | Initialize shadcn/ui |
| `--husky` / `--no-husky` | Set up Husky + lint-staged |
| `-y, --yes` | Skip prompts (requires project name) |

## Generated layout

```text
src/
├── api/
├── assets/
├── components/ui/
├── config/
├── constants/
├── features/
├── hooks/
├── layouts/
├── lib/          # axios, query-client, utils
├── providers/    # AppProvider
├── routes/       # TanStack Router
├── services/
├── store/
├── styles/
├── types/
└── utils/
```

Path alias: `@/*` → `src/*`

## Development (this package)

```bash
npm install
npm run build -w create-react-stack
node packages/create-react-stack/dist/cli.js my-app --yes
```

## Plugin-style architecture

Tasks are registered on a pipeline. Optional features can be added later via `registerPlugin()` without changing the core runner:

```ts
import { registerPlugin, defineTask } from 'create-react-stack'

registerPlugin({
  id: 'vitest',
  name: 'Vitest',
  tasks: [
    defineTask({
      id: 'setup-vitest',
      title: 'Setup Vitest',
      async run(ctx) {
        // ...
      },
    }),
  ],
})
```

## License

MIT
