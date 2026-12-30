# AI Powered QEF

**AI Test Gen** is an authenticated Electron desktop application for test engineers. The user signs in, imports a local project, and the app indexes it locally to build _source code context_. The user then selects a request (a custom prompt, a JIRA issue, or an Azure DevOps work item) as _user request context_. The app sends both contexts to a server-side AI agent, which returns a structured proposal to generate or update tests (Playwright JS/TS, Selenium Java, REST Assured). Nothing is written to disk until the user reviews the diffs and accepts or rejects each file.

It is **not** a general chatbot, a Q&A tool or an autonomous agent, and V1 does not execute commands.

Technically it is an Electron app with a React renderer, built with Vite and TypeScript. The main process and the renderer talk only through a typed, validated IPC contract.

## Contents

- [Product documentation](#product-documentation)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Adding an IPC feature](#adding-an-ipc-feature)
- [Coding style](#coding-style)
- [Branching strategy](#branching-strategy)
- [Git tag strategy](#git-tag-strategy)
- [Commit messages](#commit-messages)
- [Pull requests](#pull-requests)
- [Engineering rules](#engineering-rules)
- [Git hooks and CI](#git-hooks-and-ci)
- [Packaging and releases](#packaging-and-releases)
- [Security model](#security-model)
- [Roadmap](#roadmap)

## Product documentation

The `docs/` folder holds the V1 design set. Start with the overview.

| Document                                                     | Read it for                                         |
| ------------------------------------------------------------ | --------------------------------------------------- |
| [Overview](./docs/app-overview.md)                           | One-page product summary and V1 scope               |
| [Architecture overview](./docs/app-architecture-overview.md) | System architecture                                 |
| [Development blueprint](./docs/app-development-blueprint.md) | Target engineering standards, security, testing, CI |
| [Development timelines](./docs/app-development-timelines.md) | Delivery phases                                     |
| [Management overview](./docs/app-management-overview.md)     | Management summary                                  |

## Tech stack

| Area      | Tools                                                    |
| --------- | -------------------------------------------------------- |
| Shell     | Electron                                                 |
| Renderer  | React, Vite                                              |
| Language  | TypeScript (strict)                                      |
| Contracts | Zod                                                      |
| Logging   | Winston                                                  |
| Quality   | ESLint (type-aware), Prettier, Husky, lint-staged, madge |
| State     | Redux Toolkit                                            |
| Data      | TanStack Query (calls to the main process)               |
| UI        | MUI, Emotion                                             |
| Packaging | electron-builder                                         |

## Getting started

### Prerequisites

- Node.js 25 or newer. CI and releases use Node 26 (LTS), pinned in `.nvmrc`, so Node 26 is recommended.
- npm
- Git

### Install

All commands run from the repository root.

```powershell
npm install
```

`npm install` also installs the Git hooks (see [Git hooks and CI](#git-hooks-and-ci)).

### Electron binary download behind the proxy

If the Electron binary fails to download on the corporate network, run this in PowerShell and then retry:

```powershell
$env:ELECTRON_GET_USE_PROXY = "1"
$env:HTTP_PROXY = "http://wpdera01.internal.vodafone.com:8080"
$env:HTTPS_PROXY = "http://wpdera01.internal.vodafone.com:8080"

node node_modules/electron/install.js
```

### Run in development

```powershell
npm run dev
```

This starts Vite and opens the Electron window with hot reload for the renderer. In development the window loads the dev server. The URL is read from `VITE_DEV_SERVER_URL` and is accepted only when it is a credential-free loopback `http` URL. Packaged builds ignore it.

### Before you push

```powershell
npm run check
```

## Scripts

| Script                                  | What it does                                                        |
| --------------------------------------- | ------------------------------------------------------------------- |
| `npm run dev`                           | Starts Vite and Electron in development                             |
| `npm run typecheck`                     | Runs `tsc --noEmit`                                                 |
| `npm run lint`                          | Runs ESLint with zero warnings allowed                              |
| `npm run lint:fix`                      | Runs ESLint and applies safe fixes                                  |
| `npm run format`                        | Formats the whole project with Prettier                             |
| `npm run format:check`                  | Fails if any file is not formatted                                  |
| `npm run check`                         | Typecheck, lint, cycle check and format check. This is what CI runs |
| `npm run check:cycles`                  | Fails on runtime circular imports (madge)                           |
| `npm run build`                         | Cleans, runs `check`, then builds the app into `dist/`              |
| `npm run package`                       | Builds, then packages installers for the current platform           |
| `npm run package:win`, `:mac`, `:linux` | Builds, then packages for a specific platform into `release/`       |

## Project structure

```text
root/
├── src/               Renderer (React). No access to Electron or Node.
│   ├── components/    core (buttons, inputs, list, misc, typography), icons, providers
│   ├── hooks/         One folder per area: desktop, form, misc, store
│   ├── services/      Plain TypeScript, no React. desktop/ is the typed client for window.api
│   ├── store/         Redux Toolkit: slices, thunks, listeners and the useSlice hook
│   ├── layout/        App shell, panes and the MUI registry
│   ├── theme/         MUI palette, variables and theme
│   └── config/        App, label, measurement and environment config
├── electron/          Main process
│   ├── bridge/        Preload bridge: exposes the typed API as window.api
│   ├── config/        App configuration (window, paths, IPC limits, URL allowlist)
│   ├── errors/        Main-process error classes
│   ├── ipc/           IPC registry, handlers, limits and event sending
│   ├── lifecycle/     App startup and shutdown
│   ├── security/      Origin guards, navigation and session policy, app:// protocol
│   ├── services/      Business logic, one folder per service
│   ├── utils/         Shared main-process helpers, for example toIpcError
│   └── window/        Window creation and state
├── shared/            Code used by both sides. Must stay environment-neutral.
│   ├── contracts/     IPC contracts, one folder per feature
│   ├── errors/        BaseError and error codes
│   ├── logger/        Winston logger factory
│   └── utils/         Pure helpers
├── .husky/            Git hooks
└── electron-builder.json5
```

Path aliases: `@/src`, `@/shared` and `@/electron`.

### Layer rules

ESLint enforces these boundaries:

- `src/` must not import `electron` or anything from `electron/`.
- `electron/` must not import from `src/`.
- `shared/` must not import `electron`, `react`, `src/` or `electron/`.

### Imports and barrels (`src/`)

A barrel is an `index.ts` that re-exports a folder's public API.

**Dependency direction.** Imports only point down this list; never back up.

`pages` → `layout` → `components/providers` → `components/core` → `components/icons`; and `components` → `hooks` → `services` / `store` → `config` / `shared`.

Rules enforced by ESLint:

- `services/` is plain TypeScript: no React, hooks, components, layout, pages or store.
- `store/` must not import hooks, components, layout or pages.
- `hooks/` must not import layout or pages. Type-only imports from components are fine.

**Where an `index.ts` goes**

| Folder                                                                                                                 | Barrel? |
| ---------------------------------------------------------------------------------------------------------------------- | ------- |
| A module other areas import: `components/core`, `hooks/form`, `services/desktop`, `store`, `config`, `theme`, `layout` | Yes     |
| A group inside `components/core` that its siblings import (`buttons`, `inputs`)                                        | Yes     |
| Container folders: `components/`, `hooks/`, `services/`, `pages/`                                                      | No      |
| Internals of a module, e.g. `store/helpers`, `store/registries`, `store/slices`                                        | No      |

An `index.ts` contains only `export ... from` lines (ESLint rejects any other code). Put real code in a named file such as `appConfig.ts`.

**How to import**

| From → to                         | Use                                         | Example                                |
| --------------------------------- | ------------------------------------------- | -------------------------------------- |
| Same folder                       | `./file`                                    | `./types`                              |
| Sibling folder in the same module | `../folder` (its barrel)                    | `../typography`                        |
| Another area or module            | Alias, one level inside the area            | `@/src/components/core`, `@/src/store` |
| Inside `store/`                   | Relative file paths (it has no sub-barrels) | `../registries/featureRegistry`        |

Never import your own barrel, a bare container (`@/src/components`), a path deeper than `@/src/<area>/<module>`, or a sibling's files (`../inputs/TextField`).

**Cycles and depth**

- Runtime import cycles are forbidden; `npm run check:cycles` (madge) fails on them. Type-only imports are ignored, because they disappear at build time.
- Keep folders at most three levels below `src/`.

## Architecture

The app follows a contract-first IPC design.

```text
Renderer  ──window.api──►  Preload bridge  ──ipcRenderer──►  ipcMain handler  ──►  Service
 (src)                      (electron/bridge)                 (electron/ipc)        (electron/services)
```

1. **Contract** (`shared/contracts/<feature>`): declares each method with Zod request and response schemas, and each main-to-renderer event with a payload schema. Channel names, types and the preload API are all derived from it.
2. **Bridge**: exposes only the contract methods to the renderer.
3. **Handler** (`electron/ipc/handlers`): a thin adapter that registers service methods against a contract.
4. **Registry** (`electron/ipc/registry`): for every channel it checks the sender, applies the rate limit, validates the request, runs the handler with a timeout, and validates the response.
5. **Service** (`electron/services`): the real logic. Services never depend on IPC.

Every IPC call returns an `IpcResult`: either `{ ok: true, data }` or `{ ok: false, error: { code, message } }`. The renderer never receives raw errors.

### Error handling

- All application errors extend `BaseError` (`shared/errors`). It carries a stable `code`, an `expose` flag, an optional `cause` and log-only `context`.
- `ValidationError`, `ForbiddenError`, `RateLimitError` and `TimeoutError` are safe to show to the renderer. `InternalError` and `IpcRegistrationError` are not.
- `toIpcError` is the single boundary. Exposed errors pass through. Anything else becomes `Internal error (<id>)`, and the full error is logged against that ID.
- Throw a typed error from a service. Never return error objects ad hoc.

### Logging

Use the logger, never `console.*` (ESLint blocks it). Create a bound child per module:

```ts
import { logger } from '@/shared/logger';

const log = logger.child({ actor: 'ipc' });
log.warn('Request rejected', { meta: { channel } });
```

Log files (`error.log`, `global.log`) are written to Electron's per-user logs folder. Never log request payloads or secrets.

## Adding an IPC feature

1. **Contract**: add `shared/contracts/<feature>/` with the schema and a `defineFeature(...)` contract. Register it in `shared/contracts/registry.ts`. Channel collisions are checked automatically.
2. **Service**: add `electron/services/<feature>/`, one file per method, plus an `index.ts` exporting `<feature>Service`.
3. **Handler**: add `electron/ipc/handlers/<feature>.ts` that calls `ipcRegistry.registerAll(contract, { method: service.method })`, and call it from `registerIpcHandlers`.
4. **Renderer**: call `desktop.<feature>.<method>()` from `@/src/services/desktop`, or use `useDesktopQuery`, `useDesktopMutation` and `useDesktopEvent` from `@/src/hooks/desktop` in components. Both are typed from the contract automatically.

Throw `ValidationError` for bad input from a service. Do not import IPC types into a service.

### Calling the main process from the renderer

| Need                                | Use                                                          |
| ----------------------------------- | ------------------------------------------------------------ |
| Fetch data for a component          | `useDesktopQuery('app', 'getInfo')`                          |
| Run an action (save, open, write)   | `useDesktopMutation('shell', 'openExternal')`                |
| Listen to a main-process event      | `useDesktopEvent('window', 'stateChanged', listener)`        |
| Call from a thunk or plain function | `await desktop.system.getPlatform()` (throws `DesktopError`) |
| Handle failure without `try/catch`  | `await attempt(() => desktop.system.getPlatform())`          |
| Feature name known only at runtime  | `callDesktop(feature, method, ...args)`                      |

Responses and event payloads are validated against the contract. A missing `window.api` throws a clear error at call time.

### Renderer state

Redux Toolkit holds UI and app state. Each slice lives in `src/store/slices/<name>/` and is registered in `store/registries`. Components read it through `useSlice('layout', selector)`, which returns `{ state, actions, thunks }`. Use `usePane` for pane open and size. Data fetched from the main process belongs in TanStack Query, not in the store.

## Coding style

Prettier and ESLint are the source of truth. Format on save is configured in `.vscode/settings.json`.

### Formatting

- Tabs for indentation, single quotes, semicolons, 80-column width.
- No trailing commas.
- LF line endings.
- Markdown, YAML and `package.json` use 2 spaces.

### Conventions

- **Functional style. No classes.** The only exception is error classes extending `BaseError`.
- **One function per file**, in a folder named for what it belongs to, with an `index.ts` that exports the public surface.
- **Services are used through their object**: call `appService.getInfo()`, never import `getInfo` directly.
- **Named exports only** from the barrel files.
- **JSDoc on exported functions and types**, explaining what they do. Keep other comments for things that are not obvious.
- **Types**: no `any`, use `import type` for type-only imports, and keep `strict` clean.
- **Errors**: throw `BaseError` subclasses. No bare `throw new Error(...)` for application errors.
- **Logging**: use `logger.child`, no `console.*`.
- **Naming**: `camelCase` for functions and variables, `PascalCase` for types and error classes, file name matches its main export.
- **Keep layers apart**: contracts in `shared`, logic in `services`, adapters in `ipc/handlers`.

## Branching strategy

We use short-lived branches off `main`. This is a proposal, so change it if the team prefers otherwise.

- `main` is always releasable. Do not push to it directly. Merge through a pull request.
- Branch from `main`, keep branches small, and merge or delete them within a few days.

| Prefix      | Use for                               | Example                    |
| ----------- | ------------------------------------- | -------------------------- |
| `feature/`  | New functionality                     | `feature/report-export`    |
| `fix/`      | Bug fixes                             | `fix/window-state-restore` |
| `refactor/` | Internal changes, no behaviour change | `refactor/ipc-registry`    |
| `docs/`     | Documentation only                    | `docs/readme-setup`        |
| `chore/`    | Tooling, dependencies, CI             | `chore/update-electron`    |
| `hotfix/`   | Urgent fix for a release              | `hotfix/csp-regression`    |

### Git tag strategy

Use Semantic Versioning (`MAJOR.MINOR.PATCH`) for desktop releases. Create an
annotated tag from the released commit on `main` using the
`desktop-vX.Y.Z` format:

```powershell
git switch main
git pull --ff-only
git tag -a desktop-v1.0.0 -m "Release desktop-v1.0.0"
git push origin desktop-v1.0.0
```

- Increment `MAJOR` for incompatible product or contract changes.
- Increment `MINOR` for backward-compatible functionality.
- Increment `PATCH` for backward-compatible fixes and maintenance.
- Tag only commits that have passed CI and are ready for release.
- Do not move or reuse a published tag; create a new patch version instead.
- Tags matching `desktop-v*` trigger the desktop release workflow.

## Commit messages

Commit messages are a guideline and are not enforced by a hook. Please follow this format so the history stays readable:

```text
<type>(<optional scope>): <short summary in the imperative>

<optional body: what changed and why>
```

Types: `feat`, `fix`, `refactor`, `docs`, `style`, `perf`, `test`, `build`, `ci`, `chore`.

Examples:

```text
feat(ipc): add per-channel rate limiting
fix(security): block credentials in external URLs
refactor(services): split each service into one file per method
docs: add setup and contribution guide
chore(deps): update electron
```

Rules of thumb:

- Summary in the imperative ("add", not "added"), no trailing full stop, around 72 characters or fewer.
- One logical change per commit. Commit formatting-only changes separately from behaviour changes.
- Explain the why in the body when it is not obvious.

## Pull requests

- Keep them focused and small enough to review in one sitting.
- Describe what changed, why, and how you checked it.
- `npm run check` must pass. CI runs it on every pull request.
- Squash merge into `main`, using a summary line in the format above.

## Engineering rules

These come from the blueprint's contributing rules and apply to every change:

- The renderer cannot access Node.js or call raw IPC. It uses `window.api` only.
- Every IPC payload is validated at runtime, and every privileged sender is checked.
- Secrets never enter the renderer, and secrets or source code never enter routine logs.
- AI never writes files directly. Every AI write becomes a reviewed change.
- Expensive work must not block the Electron main process, and long operations must be cancellable.
- Integrations sit behind adapters, and provider-specific shapes do not leak past them.
- A new IPC channel needs a contract, a runtime schema, an authorization rule and tests.
- A new dependency needs a review of ownership, licence, security, size and maintenance.
- Signed releases are produced only from CI.

A feature is done when it type-checks and lints cleanly, handles error and cancelled states, logs in a structured and redacted way, and its documentation is updated. Tests are expected by the blueprint but are not set up yet (see the roadmap).

## Git hooks and CI

Hooks are installed by `npm install` through Husky, and run from the repository root:

| Hook         | Runs                                                    |
| ------------ | ------------------------------------------------------- |
| `pre-commit` | `lint-staged`: ESLint and Prettier on staged files only |
| `pre-push`   | `npm run typecheck`                                     |

Rules for `lint-staged` live in `.lintstagedrc`. Hooks can be skipped locally with `--no-verify`, so CI is the real gate.

CI (`.github/workflows/ci-desktop.yml`) runs `npm run check`, a build, and an audit of production dependencies.

If your editor shows formatting errors on every file, restart the ESLint server and make sure the Prettier extension is the default formatter (see `.vscode/extensions.json`).

## Packaging and releases

```powershell
npm run package:win
```

Output goes to `release/<version>/`. Packaging applies Electron fuses (no `RunAsNode`, no `NODE_OPTIONS`, ASAR integrity validation, load only from ASAR).

### Code signing

`electron-builder` signs the packaged app automatically when a certificate is provided, and skips signing otherwise.

- Local: set `CSC_LINK` (path or base64 of the `.pfx` / `.p12`) and `CSC_KEY_PASSWORD` before running `npm run package:win` or `package:mac`.
- CI: [release-desktop.yml](./.github/workflows/release-desktop.yml) reads these repository secrets: `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`, `MAC_CSC_LINK`, `MAC_CSC_KEY_PASSWORD`.
- macOS notarization is not configured yet.

## Security model

- `contextIsolation` and `sandbox` are on, and `nodeIntegration` is off.
- The renderer is served from a custom `app://` protocol with a strict Content-Security-Policy and security headers. Inline styles and scripts are blocked.
- Every IPC call must come from the main frame of the app origin. Requests and responses are validated with Zod, and calls are rate limited and time limited.
- Navigation is limited to the app origin, new windows are denied, and webviews and device permissions are blocked.
- External links open in the browser only for HTTPS URLs without credentials whose host is in `externalUrls.allowedHosts` (`electron/config/config.ts`). An empty list blocks everything.

To report a security issue, contact the maintainers directly rather than opening a public issue.

## Roadmap

Progress is tracked in the [`tracker/`](./tracker) folder:

- [ROADMAP.md](./tracker/ROADMAP.md): the full checklist from foundation to release. Finished items are ticked.
- [CURRENT.md](./tracker/CURRENT.md): the task in progress, with scope, tasks and open questions. Reset it from [TEMPLATE.md](./tracker/TEMPLATE.md) when starting the next task.
