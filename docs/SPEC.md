# Project specification

Original product brief for **create-react-stack**. The living implementation lives in `packages/create-react-stack`.

## Goal

Build a Node.js CLI named **create-react-stack** that scaffolds a modern React application with opinionated defaults.

The CLI should always install the **latest stable versions** of all dependencies instead of relying on a pre-generated template with locked versions.

## Stack

Vite, React, TypeScript, TanStack Router, TanStack Query, Axios, Tailwind CSS, shadcn/ui, Lucide React, ESLint, Prettier, Husky, lint-staged, EditorConfig, clsx, class-variance-authority, tailwind-merge.

Package managers: npm, pnpm, yarn, bun.

## Commands

```bash
npx create-react-stack@latest my-app
create-react-stack   # interactive
```

See `packages/create-react-stack/README.md` for flags and architecture.
