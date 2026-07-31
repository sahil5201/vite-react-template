# Deploy & distribute create-react-stack

Plan for publishing this monorepo to **GitHub**, **GitLab**, or a self-hosted Git host (**OneDev**, Gitea, Forgejo, etc.), and for making the CLI installable by others.

---

## Goals

| Goal | Outcome |
| --- | --- |
| Source of truth | Repo lives on GitHub or self-hosted Git |
| Install from registry | `npx create-react-stack@latest` (npm) |
| Install from Git | `npx` / `npm create` from a git URL (no npm account required) |
| Releases | Tagged versions (`v0.1.0`) with changelog / CI |

You can stop after **hosting the repo**, or continue to **npm** for widest adoption.

---

## 0. Pre-flight checklist

Do these once before the first push.

### Package readiness

- [ ] `packages/create-react-stack/package.json` has correct `name`, `version`, `bin`, `files`, `license`, `repository`, `homepage`, `bugs`
- [ ] `npm run build` succeeds and `dist/cli.js` has a shebang (`#!/usr/bin/env node`)
- [ ] `engines.node` matches what you support (`>=22`)
- [ ] No secrets in the repo (`.env`, tokens); `.gitignore` covers `node_modules/`, `dist/` is built at publish time
- [ ] Root and package `README.md` describe install + usage

### Suggested `package.json` fields to add before publish

In `packages/create-react-stack/package.json`:

```json
{
  "repository": {
    "type": "git",
    "url": "git+https://github.com/<org>/create-react-stack.git",
    "directory": "packages/create-react-stack"
  },
  "homepage": "https://github.com/<org>/create-react-stack#readme",
  "bugs": {
    "url": "https://github.com/<org>/create-react-stack/issues"
  },
  "publishConfig": {
    "access": "public"
  }
}
```

For GitLab / OneDev, swap the host in `url` / `homepage` / `bugs`.

### Local verify

```bash
npm install
npm run build
npm run typecheck
node packages/create-react-stack/dist/cli.js /tmp/crs-smoke --yes --no-git --no-husky
```

---

## 1. Deploy the repository

### Option A — GitHub

1. Create an empty repo (e.g. `create-react-stack`) under your user/org. Do **not** initialize with a README if this folder already has one.
2. From the project root:

```bash
git init
git add .
git commit -m "Initial commit: create-react-stack CLI"
git branch -M main
git remote add origin git@github.com:<org>/create-react-stack.git
git push -u origin main
```

3. Repo settings (recommended):
   - **About**: description + topics (`react`, `vite`, `cli`, `scaffold`)
   - **Releases**: use GitHub Releases for tags (`v0.1.0`)
   - **Actions**: enable workflows (see §3)
   - **Packages**: optional if you later publish to GitHub Packages instead of npm

### Option B — GitLab (gitlab.com or self-hosted)

1. Create a new project (empty).
2. Push:

```bash
git remote add origin git@gitlab.example.com:<group>/create-react-stack.git
git push -u origin main
```

3. Enable **CI/CD** if you want `.gitlab-ci.yml` (see §3).
4. For a private registry: **Deploy → Package Registry** (npm) or document git-based install for consumers.

### Option C — OneDev (or Gitea / Forgejo)

1. Create a project/repo in the UI.
2. Copy the HTTP or SSH clone URL.
3. Push:

```bash
git remote add origin ssh://onedev.example.com/<project>/create-react-stack
# or: git@onedev.example.com:<project>/create-react-stack.git
git push -u origin main
```

4. Configure:
   - **Build specs** / jobs for `npm ci && npm run build && npm run typecheck`
   - **Tags / releases** for versioned clones
   - Access tokens for CI if publishing to npm or an internal registry

### Branching model (all hosts)

| Branch / tag | Purpose |
| --- | --- |
| `main` | Stable default |
| `vX.Y.Z` tags | Immutable releases |
| Optional `develop` | Integration before release |

---

## 2. How consumers install (distribution plan)

Pick one or more channels.

### Channel 1 — npm (public, recommended for open source)

Best UX: `npx create-react-stack@latest my-app` and `npm create react-stack@latest`.

**Publish from the package directory:**

```bash
cd packages/create-react-stack
npm login
npm version patch   # or minor / major
npm publish --access public
git push && git push --tags
```

Because this is a monorepo workspace, either:

- Publish only from `packages/create-react-stack` (simplest), or
- Use a release tool later (`changesets`, `nx release`, etc.)

**npm name note:** `create-*` packages integrate with `npm create <name>`. Keep the package name `create-react-stack`.

### Channel 2 — Git URL (GitHub / GitLab / OneDev, no npm)

Useful for private/self-hosted setups or before the first npm release.

```bash
# GitHub
npx github:<org>/create-react-stack#main

# Explicit git + subdirectory (npm 7+)
npm exec --package=git+https://github.com/<org>/create-react-stack.git#main create-react-stack -- my-app

# SSH (private)
npx --package=git+ssh://git@gitlab.example.com:<group>/create-react-stack.git create-react-stack -- my-app
```

**Important for monorepos:** many tools expect `package.json` at the repo root. Two approaches:

1. **Document install from the package path** after clone:

   ```bash
   git clone <repo-url>
   cd create-react-stack
   npm install
   npm run build
   node packages/create-react-stack/dist/cli.js my-app --yes
   ```

2. **Or** add a root `bin` / publish helper later so `npx` from git resolves cleanly (optional follow-up).

For private OneDev/GitLab, ensure the consumer machine has SSH keys or a personal access token with `read_repository`.

### Channel 3 — Private npm registry

Point clients at your registry, then publish as usual:

```bash
# .npmrc (consumer or CI)
@your-scope:registry=https://npm.onedev.example.com/
//npm.onedev.example.com/:_authToken=${NPM_TOKEN}

npm publish --access restricted
```

Same idea for GitLab Package Registry / Verdaccio / Nexus.

### Channel 4 — Global install from a built tarball

```bash
cd packages/create-react-stack
npm pack
npm install -g ./create-react-stack-0.1.0.tgz
create-react-stack my-app
```

Good for air-gapped or OneDev artifact uploads.

---

## 3. CI / CD plan

### GitHub Actions (example)

Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - run: npm run typecheck
```

Optional release workflow on tag `v*`:

```yaml
name: Publish

on:
  push:
    tags: ['v*']

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          registry-url: https://registry.npmjs.org
      - run: npm ci
      - run: npm run build
      - run: npm publish --access public
        working-directory: packages/create-react-stack
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

Store `NPM_TOKEN` in GitHub → Settings → Secrets.

### GitLab CI (example)

`.gitlab-ci.yml`:

```yaml
image: node:22

stages: [build, publish]

build:
  stage: build
  script:
    - npm ci
    - npm run build
    - npm run typecheck

publish:
  stage: publish
  rules:
    - if: $CI_COMMIT_TAG
  script:
    - npm ci
    - npm run build
    - cd packages/create-react-stack && npm publish --access public
  variables:
    NPM_TOKEN: $NPM_TOKEN
  before_script:
    - echo "//registry.npmjs.org/:_authToken=${NPM_TOKEN}" > ~/.npmrc
```

### OneDev

1. Add a **Build Spec** job: checkout → `npm ci` → `npm run build` → `npm run typecheck`.
2. On tag builds, add a step that runs `npm publish` with a secret `NPM_TOKEN`, or upload `npm pack` output as a **build artifact**.
3. Mirror to GitHub later if you want dual hosting (`git remote add github …` + push tags).

---

## 4. Release checklist (repeatable)

For each version:

1. Update `packages/create-react-stack/package.json` `version` (or `npm version` in that package).
2. Update package README / changelog if you keep one.
3. `npm run build && npm run typecheck`
4. Commit: `chore: release v0.1.1`
5. Tag: `git tag v0.1.1 && git push origin main --tags`
6. Create a GitHub/GitLab/OneDev **Release** from the tag (paste notes).
7. Publish to npm (manual or CI).
8. Smoke-test:

   ```bash
   npx create-react-stack@0.1.1 smoke-app --yes
   ```

---

## 5. Recommended rollout sequence

```text
Week 0  Local build + smoke scaffold
   │
Week 1  Push to GitHub OR self-hosted Git (OneDev / GitLab)
   │    Document clone + node packages/.../dist/cli.js install path
   │
Week 2  Add CI (build + typecheck on main)
   │
Week 3  First git tag v0.1.0 + Release notes
   │
Week 4  npm publish (public or private registry)
   │    Document npx / npm create in root README
   │
Later   Automate publish on tags; optional Changesets; dual remotes
```

---

## 6. Hosting comparison (quick pick)

| Host | Best when | Install path |
| --- | --- | --- |
| **GitHub** | Open source, npm + Actions | `npx` from npm; Releases; easy discoverability |
| **GitLab** | Existing GitLab org / self-host | Same + Package Registry |
| **OneDev** | Internal / self-hosted, simple CI | Git clone, SSH `npx`, or artifact tarball |
| **npm only** | Already hosted elsewhere | Still push source to *some* Git remote for issues/PRs |

---

## 7. Security & ops notes

- Prefer **SSH deploy keys** or short-lived **CI tokens** over personal passwords.
- Never commit `NPM_TOKEN` / OneDev access tokens; use host secret stores.
- Pin CI to **Node 22+** to match `engines`.
- For private CLIs, prefer **private npm** or **git+ssh** over publishing public packages with private logic.
- After first publish, enable **2FA** on the npm account and use granular access tokens.

---

## 8. Docs to update when you go live

After the remote URL is known, update:

| File | Change |
| --- | --- |
| Root `README.md` | Clone URL, install commands |
| `packages/create-react-stack/README.md` | `npx` / git install examples |
| `packages/create-react-stack/package.json` | `repository`, `homepage`, `bugs` |
| This doc | Replace `<org>` / `example.com` placeholders |

---

## 9. Minimal “self-hosted only” path (OneDev example)

If you will **not** use public npm:

1. Push repo to OneDev (§1-C).
2. Tag `v0.1.0`.
3. Tell teammates:

   ```bash
   git clone ssh://onedev.example.com/<project>/create-react-stack
   cd create-react-stack && npm install && npm run build
   node packages/create-react-stack/dist/cli.js my-app --yes
   ```

4. Optional: attach `npm pack` `.tgz` to the OneDev release and install with `npm install -g <artifact-url-or-file>`.

That is enough for internal adoption without an npm account.
