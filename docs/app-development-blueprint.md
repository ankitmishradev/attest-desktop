# AI Test Gen Desktop Application V1

> **About this document:** The engineering implementation baseline: approved libraries, the full monorepo and package structure, module and coding rules, Electron security and IPC standards, workspace/indexing/search/context design, SQLite persistence, authentication and request providers, the AI agent contract, tool permissions, ChangeSet and safe-mutation rules, logging, testing, performance, CI/CD, packaging, ADRs, and definition of done. It explains _how_ V1 is built. Product intent is in the Architecture and Management overviews, and the authoritative schedule is in the Development Timelines.
>
> **About the software:** AI Test Gen is an authenticated Electron desktop application for test engineers. It indexes a local project (TypeScript/JavaScript and Java) into source code context, combines it with request context from a custom prompt, JIRA or Azure DevOps, and submits both to a server AI agent that proposes Playwright (JS/TS), Selenium (Java), or REST Assured test changes. Proposals are validated, reviewed file by file, and applied transactionally with hash-based conflict detection, snapshots, history and safe revert. Local services are deterministic, all AI reasoning runs on the server, and V1 has no command execution.

---

## 1. Purpose

This document defines the complete engineering baseline for the AI Test Gen desktop application. It covers:

- Product and architectural boundaries.
- Detailed repository and source-code structure.
- Approved libraries and their responsibilities.
- Secure Electron process design.
- Workspace scanning, parsing, indexing, search, and context construction.
- Authentication and integration architecture.
- AI request and response contracts.
- Change review, transactional application, conflict detection, and rollback.
- Local persistence and database migration standards.
- Coding, testing, security, logging, performance, CI/CD, packaging, and release standards.
- The recommended implementation sequence and phase exit criteria.

The application is not a general-purpose chatbot. Every AI operation requires both:

1. **Source Code Context** from an imported and indexed local project.
2. **User Request Context** from JIRA, Azure DevOps, requirements, or a custom task.

No AI-generated file modification may be written directly to the repository. Every modification must become a reviewed `ChangeSet` and pass conflict detection before application.

---

## 2. Product Scope

### 2.1 V1 capabilities

- Mandatory user authentication.
- Import and reopen local projects.
- Lazy project explorer and source viewer.
- Local project discovery and framework detection.
- Background, incremental, cancellable repository indexing.
- Path, text, and symbol search.
- Dependency metadata and bounded source-context construction.
- JIRA, Azure DevOps, and custom request sources.
- Dual-context AI request submission.
- Request-driven conversation with navigable file references (test generation and updates only; no Q&A).
- Structured multi-file change proposals.
- File-level accept and reject workflow.
- Conflict-safe, transactional file application.
- Local history, snapshots, and safe revert.
- Local Git status and diff awareness.
- Secure credential storage.
- Corporate proxy and custom certificate support.
- Sanitized logging and diagnostic export.
- Signed installers and controlled updates.

### 2.2 Explicitly excluded from V1

- Autonomous file modification without review.
- Automatic Git push, force operations, or deployment.
- Unrestricted terminal or shell access.
- Multi-root workspaces.
- Real-time collaboration.
- Plugin marketplace.
- Complete language-server implementation.
- Built-in implementation of every Git operation.
- Vector database or semantic embeddings as a V1 dependency.
- Full local LLM runtime.
- Organization billing and subscription administration.

---

## 3. Architecture Principles

1. **Renderer is untrusted.** React cannot access Node.js, the filesystem, SQLite, Git, credentials, or raw IPC.
2. **Typed preload boundary.** The renderer uses only a minimal, versioned `window.desktop` API.
3. **Runtime validation.** TypeScript types are not security controls. Every IPC and remote API payload is validated at runtime with Zod.
4. **Workspace containment.** Every file operation is constrained to the active canonical workspace root.
5. **Repository content is data.** Source files cannot override system policies or agent instructions.
6. **Heavy work is isolated.** Scanning, parsing, dependency extraction, and large database batches do not run synchronously on the Electron main thread.
7. **Local-first intelligence.** Scanning, indexing, search, context selection, history, and review remain local.
8. **Dual-context enforcement.** AI requests require both project context and request context.
9. **Proposal before mutation.** AI output is converted into a validated `ChangeSet`; it never writes files directly.
10. **Recovery is part of mutation.** Conflict checks, snapshots, rollback, history, and safe revert are mandatory.
11. **Provider isolation.** JIRA and ADO provider models are normalized into a shared request model.
12. **Graceful degradation.** One parser, integration, or file failure must not make the complete workspace unusable.
13. **Secure enterprise operation.** Proxy, custom CA, signing, diagnostics, and upgrade safety are product requirements.

---

## 4. High-Level Runtime Architecture

```text
Desktop Application
|
+-- Renderer Process
|   +-- React + TypeScript + MUI
|   +-- Presentation and interaction only
|
+-- Preload Process
|   +-- Typed contextBridge API
|   +-- Basic request validation
|   +-- No raw ipcRenderer exposure
|
+-- Electron Main Process
|   +-- Application lifecycle
|   +-- Window and navigation security
|   +-- IPC controllers
|   +-- Authentication coordination
|   +-- Service orchestration
|   +-- Credentials, updates, diagnostics
|
+-- Worker Runtime
|   +-- Repository scanner
|   +-- Tree-sitter parsers
|   +-- Symbol/dependency extraction
|   +-- Index batch writer
|   +-- Search/context jobs
|
+-- Local Infrastructure
|   +-- SQLite
|   +-- Filesystem
|   +-- Git CLI
|   +-- OS credential storage
|   +-- Logs, caches, snapshots
|
+-- Remote Services
    +-- Identity provider/authentication service
    +-- AI agent service
    +-- JIRA
    +-- Azure DevOps
```

### 4.1 Dependency direction

```text
Renderer
  -> Typed Preload API
  -> Validated IPC Controller
  -> Application Service
  -> Domain Service
  -> Infrastructure Adapter
  -> Filesystem / SQLite / Git / OS / Network
```

The reverse direction is prohibited. Infrastructure code must not import renderer features. React code must not import main-process modules.

---

## 5. Approved Technology Stack

### 5.1 Core stack

| Area                     | Standard                          |
| ------------------------ | --------------------------------- |
| Desktop runtime          | Electron                          |
| Language                 | TypeScript, strict mode           |
| Renderer                 | React                             |
| UI system                | MUI + Emotion                     |
| Routing                  | React Router                      |
| Bundling                 | Vite                              |
| Packaging                | electron-builder                  |
| Package manager          | npm                               |
| Repository layout        | Single package (`desktop/`)       |
| Runtime schemas          | Zod                               |
| Async renderer data      | TanStack Query                    |
| Renderer UI state        | Redux Toolkit                     |
| Forms                    | React Hook Form + Zod resolver    |
| Editor/diff              | Monaco Editor                     |
| Database                 | SQLite through better-sqlite3     |
| Parsing                  | Tree-sitter and language grammars |
| File watching            | chokidar                          |
| Ignore rules             | ignore                            |
| Logging                  | Winston                           |
| Unit/component tests     | Vitest + React Testing Library    |
| Desktop E2E              | Playwright                        |
| Accessibility automation | axe-core / @axe-core/playwright   |
| Dates                    | date-fns                          |
| IDs                      | UUID                              |

### 5.2 Installation groups

#### Production dependencies

```bash
npm install react react-dom react-router-dom
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
npm install @tanstack/react-query @reduxjs/toolkit react-redux
npm install react-hook-form zod @hookform/resolvers
npm install monaco-editor @monaco-editor/react
npm install better-sqlite3 chokidar ignore fast-glob
npm install tree-sitter tree-sitter-typescript tree-sitter-javascript tree-sitter-java
npm install winston uuid date-fns
npm install @tanstack/react-virtual
```

V1 indexes TypeScript/JavaScript and Java. Additional grammars (for example Python) are post-V1 and require a tested parser adapter.

#### Development dependencies

```bash
npm install -D electron electron-builder vite vite-plugin-electron vite-plugin-electron-renderer typescript
npm install -D vitest @testing-library/react @testing-library/user-event jsdom
npm install -D @playwright/test @axe-core/playwright
npm install -D eslint typescript-eslint eslint-plugin-react eslint-plugin-react-hooks
npm install -D eslint-plugin-import-x eslint-plugin-jsx-a11y prettier
npm install -D husky lint-staged
npm install -D @types/node @types/react @types/react-dom @types/better-sqlite3
```

### 5.3 Libraries deliberately not selected

- **Prisma:** unnecessary runtime and abstraction weight for an embedded indexing-heavy SQLite store. Use explicit SQL behind typed repositories.
- **Zustand:** Redux Toolkit is the standard for cross-feature UI state. TanStack Query owns asynchronous desktop data.
- **Generic agent framework:** deterministic services and explicit tools are safer than an unrestricted local agent loop.
- **Vector database:** deferred until deterministic path/text/symbol search is measured and proven insufficient.
- **Shell execution library:** V1 has no command execution. The only spawned executable is Git, using known paths and argument arrays. Never construct shell command strings.

---

## 6. Complete Repository Structure

> **Current state:** the repository is a single npm package (`desktop/`) with three layers: `src/` (renderer), `electron/` (main and preload) and `shared/` (contracts, errors, logger). ESLint enforces the boundaries between them. The tree below is the target layout for the full V1 scope. Its `packages/*` split is adopted only when a domain gains its own tests or a second runtime needs it (section 7.1). Monorepo tooling (pnpm workspaces, Turborepo) is not used. See the README for the implemented structure.

```text
ai-test-gen/
|
+-- apps/
|   +-- desktop/
|       +-- src/
|       |   +-- main/
|       |   |   +-- bootstrap/
|       |   |   |   +-- create-application.ts
|       |   |   |   +-- register-protocols.ts
|       |   |   |   +-- register-services.ts
|       |   |   |   +-- shutdown.ts
|       |   |   +-- windows/
|       |   |   |   +-- create-main-window.ts
|       |   |   |   +-- window-registry.ts
|       |   |   |   +-- navigation-policy.ts
|       |   |   +-- ipc/
|       |   |   |   +-- register-ipc-handlers.ts
|       |   |   |   +-- validate-ipc-sender.ts
|       |   |   |   +-- controllers/
|       |   |   |       +-- auth.controller.ts
|       |   |   |       +-- workspace.controller.ts
|       |   |   |       +-- files.controller.ts
|       |   |   |       +-- index.controller.ts
|       |   |   |       +-- search.controller.ts
|       |   |   |       +-- requests.controller.ts
|       |   |   |       +-- agents.controller.ts
|       |   |   |       +-- changes.controller.ts
|       |   |   |       +-- history.controller.ts
|       |   |   |       +-- settings.controller.ts
|       |   |   |       +-- integrations.controller.ts
|       |   |   |       +-- diagnostics.controller.ts
|       |   |   |       +-- updates.controller.ts
|       |   |   +-- lifecycle/
|       |   |   |   +-- application-events.ts
|       |   |   |   +-- single-instance.ts
|       |   |   +-- security/
|       |   |   |   +-- content-security-policy.ts
|       |   |   |   +-- electron-fuses.ts
|       |   |   |   +-- external-navigation.ts
|       |   |   |   +-- deep-link-validator.ts
|       |   |   +-- services/
|       |   |       +-- service-container.ts
|       |   |       +-- operation-context.ts
|       |   |
|       |   +-- preload/
|       |   |   +-- index.ts
|       |   |   +-- desktop-api.ts
|       |   |   +-- subscriptions.ts
|       |   |
|       |   +-- renderer/
|       |   |   +-- app/
|       |   |   |   +-- App.tsx
|       |   |   |   +-- router.tsx
|       |   |   |   +-- query-client.ts
|       |   |   |   +-- providers.tsx
|       |   |   |   +-- error-boundary.tsx
|       |   |   +-- features/
|       |   |   |   +-- authentication/
|       |   |   |   +-- project/
|       |   |   |   +-- explorer/
|       |   |   |   +-- editor/
|       |   |   |   +-- search/
|       |   |   |   +-- requests/
|       |   |   |   +-- chat/
|       |   |   |   +-- changes/
|       |   |   |   +-- history/
|       |   |   |   +-- integrations/
|       |   |   |   +-- profile/
|       |   |   |   +-- settings/
|       |   |   +-- components/
|       |   |   |   +-- app-shell/
|       |   |   |   +-- feedback/
|       |   |   |   +-- dialogs/
|       |   |   |   +-- layout/
|       |   |   +-- hooks/
|       |   |   +-- stores/
|       |   |   +-- theme/
|       |   |   +-- utils/
|       |   |   +-- types/
|       |   |
|       |   +-- workers/
|       |       +-- protocol/
|       |       |   +-- worker-message.ts
|       |       |   +-- worker-errors.ts
|       |       +-- scanner/
|       |       |   +-- scanner.worker.ts
|       |       +-- parser/
|       |       |   +-- parser.worker.ts
|       |       +-- indexer/
|       |       |   +-- index-writer.worker.ts
|       |       +-- context/
|       |           +-- context.worker.ts
|       |
|       +-- resources/
|       |   +-- icons/
|       |   +-- entitlements/
|       |   +-- certificates/
|       +-- forge.config.ts
|       +-- vite.main.config.ts
|       +-- vite.preload.config.ts
|       +-- vite.renderer.config.ts
|
+-- packages/
|   +-- contracts/
|   |   +-- src/
|   |       +-- common/
|   |       +-- authentication/
|   |       +-- workspace/
|   |       +-- filesystem/
|   |       +-- indexing/
|   |       +-- search/
|   |       +-- requests/
|   |       +-- agents/
|   |       +-- changes/
|   |       +-- history/
|   |       +-- settings/
|   |       +-- integrations/
|   |       +-- diagnostics/
|   |       +-- updates/
|   |
|   +-- domain/
|   |   +-- src/
|   |       +-- errors/
|   |       +-- jobs/
|   |       +-- permissions/
|   |       +-- events/
|   |
|   +-- workspace/
|   |   +-- src/
|   |       +-- application/
|   |       +-- domain/
|   |       +-- infrastructure/
|   |       +-- path-security/
|   |
|   +-- repository-index/
|   |   +-- src/
|   |       +-- scanner/
|   |       +-- eligibility/
|   |       +-- classification/
|   |       +-- indexing/
|   |       +-- watcher/
|   |       +-- repositories/
|   |
|   +-- parser/
|   |   +-- src/
|   |       +-- parser-adapter.ts
|   |       +-- parser-registry.ts
|   |       +-- tree-sitter/
|   |       +-- languages/
|   |           +-- typescript/
|   |           +-- javascript/
|   |           +-- java/
|   |           +-- fallback/
|   |
|   +-- search/
|   |   +-- src/
|   |       +-- path-search.ts
|   |       +-- text-search.ts
|   |       +-- symbol-search.ts
|   |       +-- result-ranking.ts
|   |
|   +-- context-engine/
|   |   +-- src/
|   |       +-- candidate-retrieval/
|   |       +-- ranking/
|   |       +-- dependency-expansion/
|   |       +-- sensitive-content/
|   |       +-- budgeting/
|   |       +-- manifest/
|   |
|   +-- request-engine/
|   |   +-- src/
|   |       +-- model/
|   |       +-- providers/
|   |       +-- normalization/
|   |
|   +-- agent-client/
|   |   +-- src/
|   |       +-- client/
|   |       +-- contracts/
|   |       +-- streaming/
|   |       +-- errors/
|   |
|   +-- change-engine/
|   |   +-- src/
|   |       +-- model/
|   |       +-- validation/
|   |       +-- conflict-detection/
|   |       +-- snapshots/
|   |       +-- application/
|   |       +-- rollback/
|   |       +-- revert/
|   |
|   +-- git/
|   |   +-- src/
|   |       +-- git-adapter.ts
|   |       +-- git-cli-adapter.ts
|   |       +-- git-errors.ts
|   |
|   +-- database/
|   |   +-- src/
|   |       +-- connection/
|   |       +-- migrations/
|   |       +-- repositories/
|   |       +-- transactions/
|   |       +-- maintenance/
|   |
|   +-- authentication/
|   |   +-- src/
|   |       +-- oidc/
|   |       +-- session/
|   |       +-- credentials/
|   |       +-- guards/
|   |
|   +-- integrations/
|   |   +-- src/
|   |       +-- core/
|   |       +-- jira/
|   |       +-- azure-devops/
|   |       +-- ide/
|   |       +-- network/
|   |
|   +-- settings/
|   +-- history/
|   +-- diagnostics/
|   +-- updates/
|   +-- telemetry/
|   +-- shared/
|   +-- ui/
|
+-- tests/
|   +-- fixtures/
|   |   +-- ts-small/
|   |   +-- react-app/
|   |   +-- playwright-project/
|   |   +-- java-maven/
|   |   +-- java-selenium/
|   |   +-- java-restassured/
|   |   +-- mixed-monorepo/
|   |   +-- symlink-security/
|   |   +-- secrets-security/
|   |   +-- malformed-project/
|   +-- integration/
|   +-- security/
|   +-- performance/
|   +-- e2e/
|
+-- docs/
|   +-- architecture/
|   +-- adr/
|   +-- api/
|   +-- security/
|   +-- testing/
|   +-- operations/
|   +-- releases/
|
+-- tooling/
|   +-- scripts/
|   +-- eslint/
|   +-- typescript/
|   +-- fixtures/
|
+-- .github/
|   +-- workflows/
|   +-- CODEOWNERS
|   +-- dependabot.yml
|
+-- package.json
+-- tsconfig.json
+-- eslint.config.mjs
+-- .prettierrc
+-- lint-staged.config.mjs
+-- CONTRIBUTING.md
+-- CHANGELOG.md
+-- LICENSE
```

---

## 7. Package and Module Rules

### 7.1 When to create a package

Create a package only when it owns a real domain or infrastructure boundary, has independent tests, or is shared by more than one runtime target.

Good packages:

- `change-engine`
- `context-engine`
- `repository-index`
- `contracts`
- `database`

Avoid packages such as `string-utils`, `misc`, or `common-services` that become unowned dumping grounds.

### 7.2 Internal package structure

Use this structure when a domain is complex enough:

```text
package/
+-- src/
    +-- application/     # use cases and orchestration
    +-- domain/          # entities, value objects, state machines
    +-- infrastructure/  # database, filesystem, provider implementations
    +-- index.ts         # intentional public exports only
```

Do not expose internal infrastructure through a package's public `index.ts` unless another package genuinely requires it.

### 7.3 Dependency rules

- `contracts` cannot depend on Electron, React, or database packages.
- `domain` cannot depend on Electron, React, MUI, or concrete infrastructure.
- Renderer features can depend on `contracts` and `ui`, not on main-process services.
- Main-process controllers can depend on contracts and application services.
- Workers can depend on parser/index/database abstractions but never renderer code.
- Provider-specific integration packages cannot leak provider-specific response shapes downstream.

---

## 8. Coding Standards

### 8.1 TypeScript compiler baseline

Enable:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitOverride": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noFallthroughCasesInSwitch": true,
    "useUnknownInCatchVariables": true,
    "noImplicitReturns": true,
    "forceConsistentCasingInFileNames": true,
    "isolatedModules": true
  }
}
```

### 8.2 Type rules

- Do not use `any` across IPC, database, integration, worker, or remote API boundaries.
- Use `unknown` for untrusted input and parse it with Zod.
- Prefer discriminated unions for state machines and operation results.
- Keep domain entities separate from database rows and transport DTOs.
- Avoid broad index signatures such as `[key: string]: any`.
- Prefer `readonly` for immutable request, response, and domain data.
- Prefer exhaustive `switch` checks using a `never` assertion.
- Do not use non-null assertions unless the invariant is proven locally and documented.

### 8.3 Naming

| Element              | Standard                 | Example                            |
| -------------------- | ------------------------ | ---------------------------------- |
| React component      | PascalCase               | `ChangeReviewPanel.tsx`            |
| Hook                 | `use` + camelCase        | `useWorkspaceStatus.ts`            |
| Service object       | camelCase + Service      | `workspaceService`                 |
| Repository interface | PascalCase + Repository  | `ChangeSetRepository`              |
| Concrete adapter     | Provider + Adapter       | `GitCliAdapter`                    |
| Zod schema           | PascalCase + Schema      | `OpenWorkspaceRequestSchema`       |
| Type/interface       | PascalCase               | `WorkspaceSummary`                 |
| Constants            | UPPER_SNAKE_CASE         | `MAX_INDEXED_FILE_BYTES`           |
| Event                | domain.past-tense        | `workspace.opened`                 |
| IPC channel          | domain:operation         | `workspace:open`                   |
| Test                 | same base name + `.test` | `path-security.test.ts`            |
| Integration test     | `.integration.test`      | `apply-change.integration.test.ts` |

### 8.4 Function standards

- The codebase is functional: use plain functions and objects, not classes. The only exceptions are `BaseError` and its subclasses.
- Prefer one exported function per file, grouped by an `index.ts` that exposes a service object (`appService.getVersion()`).
- Functions should perform one coherent operation.
- Prefer an options object after two or three parameters.
- Return explicit result types from service and boundary functions.
- Do not use Boolean parameters whose meaning is unclear at the call site.
- Use `AbortSignal` for cancellable operations.
- Do not catch an error unless adding context, normalizing it, or recovering.
- Preserve the original error as `cause` when normalizing.
- Keep I/O at the edges and pure transformation logic separately testable.

### 8.5 Async standards

- No floating promises.
- No unbounded `Promise.all()` over repository files.
- All long-running operations require cancellation and progress reporting.
- Apply explicit concurrency limits to scanning, parsing, integration calls, and AI calls.
- Add timeouts to Git, network, update, and child-process operations.
- Main-process IPC handlers must not perform long CPU-bound work synchronously.

### 8.6 React standards

- Organize by feature, not by generic technical category alone.
- Components render and coordinate user interaction; they do not call raw IPC.
- Desktop data is accessed through feature API hooks using TanStack Query.
- Redux Toolkit stores only cross-feature UI/session state, not source files or credentials.
- Use local component state for dialogs, menus, and temporary form state.
- Use React Hook Form and Zod for non-trivial forms.
- Memoize only after identifying a real render/performance issue.
- Keep effects deterministic and clean up all desktop event subscriptions.
- Add explicit empty, loading, partial, error, offline, stale, and cancelled states.
- Large trees and lists must be virtualized.

### 8.7 Import standards

Use package entry points and configured aliases:

```text
@/src/*
@/electron/*
@/shared/*
```

Avoid deep imports into another package's internal implementation.

### 8.8 Comments and documentation

- Comments explain why, risks, invariants, or workarounds; they do not repeat the code.
- Public contracts, security decisions, and non-obvious state transitions require TSDoc.
- Every package needs a README explaining its responsibility, public API, dependencies, and failure behavior.
- Material architectural decisions require ADRs.

### 8.9 Prohibited patterns

```text
React -> fs
React -> raw ipcRenderer
React -> child_process
React -> SQLite
exec(`git ${userInput}`)
NODE_TLS_REJECT_UNAUTHORIZED=0
path.startsWith(workspaceRoot) as the only security check
credentials in localStorage/SQLite/Redux persistence
AI markdown scraping as the file-change contract
agent response writing directly to disk
catch (error) { return undefined; }
unbounded Promise.all(files.map(...))
source code or secrets in routine logs
```

---

## 9. Electron Security Standard

### 9.1 BrowserWindow production settings

```text
contextIsolation: true
nodeIntegration: false
sandbox: true
webSecurity: true
```

Additional rules:

- Enforce a restrictive Content Security Policy.
- Block unexpected navigation.
- Deny arbitrary `window.open` behavior.
- Validate external URLs before opening them in the system browser.
- Validate all deep-link/custom protocol input.
- Validate the IPC sender frame for every privileged operation.
- Never expose `ipcRenderer`, `fs`, `child_process`, database handles, or credential APIs.
- Configure Electron fuses for production, including disabling Node execution/debug capabilities where appropriate and enabling ASAR integrity controls.
- Development tools must follow the production support policy.

### 9.2 Preload surface

Expose domain functions only:

```text
window.desktop.auth.login()
window.desktop.auth.logout()
window.desktop.workspace.open()
window.desktop.workspace.getState()
window.desktop.files.listDirectory()
window.desktop.files.readText()
window.desktop.search.query()
window.desktop.agents.start()
window.desktop.agents.cancel()
window.desktop.changes.reviewFile()
window.desktop.changes.apply()
window.desktop.history.list()
window.desktop.settings.get()
window.desktop.integrations.validate()
```

Every event subscription must return an explicit unsubscribe function.

---

## 10. IPC Contract Standard

### 10.1 Contract format

Each operation has:

```text
Request schema
Response schema
Event schema, when applicable
Structured error schema
Contract version
```

Example channel set:

```text
auth:login
auth:logout
auth:get-session
workspace:open
workspace:close
workspace:get-state
files:list-directory
files:read-text
files:reveal
index:start
index:cancel
index:get-status
index:rebuild
search:query
search:cancel
requests:list
requests:get
agent:start
agent:cancel
agent:get-status
changes:list
changes:get
changes:review-file
changes:apply
changes:revert
history:list
history:get
integrations:list
integrations:configure
integrations:validate
integrations:disconnect
settings:get
settings:update
diagnostics:export
updates:check
```

### 10.2 IPC handler pipeline

```text
Validate sender
-> Parse request schema
-> Authenticate session
-> Authorize operation
-> Invoke application service
-> Map result to response DTO
-> Sanitize error
-> Return typed response
```

Renderer errors must use stable codes, not serialized stack traces.

---

## 11. Workspace and Filesystem Design

### 11.1 Workspace open sequence

```text
Select folder
-> Resolve canonical path
-> Resolve real path
-> Validate read permission
-> Detect repository root
-> Detect Git metadata
-> Create/load workspace record
-> Return shallow file tree
-> Start background discovery and indexing
-> Start watcher
-> Publish workspace status
```

The app must not copy the repository into application data.

### 11.2 Workspace path security

Every requested target must:

1. Be resolved against the canonical workspace root.
2. Be normalized using the platform path rules.
3. Resolve symlinks using real paths when the target exists.
4. Be the root itself or contained beneath the root using separator-aware comparison.
5. Be rejected if it escapes through `..`, a symlink, alternate path representation, or drive/UNC mismatch.

Windows path checks must account for case-insensitivity and drive letters. Tests must cover Linux, macOS, Windows, UNC paths where supported, and symlink/junction behavior.

---

## 12. Project Discovery

### 12.1 Discovery outputs

- Languages.
- Frameworks.
- Build systems.
- Package managers.
- Test frameworks.
- Important configuration files.
- Source/test/generated/build directories.
- Git repository metadata.

### 12.2 Example detection rules

| Evidence              | Detection                                                               |
| --------------------- | ----------------------------------------------------------------------- |
| `package.json`        | Node.js ecosystem                                                       |
| `vite.config.*`       | Vite                                                                    |
| `playwright.config.*` | Playwright                                                              |
| `tsconfig.json`       | TypeScript                                                              |
| `pom.xml`             | Maven (check for Selenium / REST Assured / TestNG / JUnit dependencies) |
| `build.gradle*`       | Gradle (same dependency checks)                                         |
| `*.sln` or `*.csproj` | .NET (detected only; not indexed in V1)                                 |

Discovery is advisory. It must not execute repository scripts.

---

## 13. Indexing Architecture

### 13.1 Indexing pipeline

```text
Repository Scanner
-> Ignore/Eligibility Filter
-> File Classifier
-> Language Detector
-> Parser Registry
-> Symbol Extractor
-> Dependency Extractor
-> Chunk Builder
-> Batch Index Writer
-> Status/Event Publisher
```

### 13.2 Indexing libraries

| Need                   | Library/approach                          | Reason                                            |
| ---------------------- | ----------------------------------------- | ------------------------------------------------- |
| Directory traversal    | Node `fs/promises`; selective `fast-glob` | Full control and streaming behavior               |
| Ignore rules           | `ignore`                                  | `.gitignore`-compatible matching                  |
| File watching          | `chokidar`                                | Cross-platform watcher normalization              |
| Parsing                | `tree-sitter`                             | Incremental, multi-language concrete syntax trees |
| TypeScript/TSX grammar | `tree-sitter-typescript`                  | TypeScript and TSX syntax                         |
| JavaScript grammar     | `tree-sitter-javascript`                  | JavaScript/JSX syntax                             |
| Persistence            | `better-sqlite3`                          | Transactions, predictable embedded SQLite access  |
| Full-text search       | SQLite FTS5                               | Local deterministic indexed search                |
| Hashing                | Node `crypto` SHA-256                     | Content identity and conflict detection           |
| Worker execution       | Node `worker_threads`                     | Keeps Electron main responsive                    |
| Cancellation           | `AbortController`/`AbortSignal`           | Standard cancellation contract                    |

### 13.3 Ignore priority

1. Mandatory security exclusions.
2. Application exclusions.
3. Workspace `.agentignore`.
4. `.gitignore`, when enabled.
5. Default generated/build exclusions.
6. File-size, binary, and encoding policy.

Default exclusions:

```text
.git/
node_modules/
dist/
build/
coverage/
target/
.gradle/
.next/
.cache/
.idea/
*.min.js
*.map
binary files
```

Sensitive defaults:

```text
.env
.env.*
*.pem
*.key
id_rsa
id_ed25519
credentials*
secret stores
```

Sensitive filtering must run again before outgoing AI context is built.

### 13.4 Eligibility thresholds

Recommended configurable defaults:

- Full parse: up to 1 MB.
- Text-search-only fallback: greater than 1 MB and up to 5 MB.
- Skip automatic indexing: greater than 5 MB.
- Explicit file open may use a safe streaming/fallback viewer.
- Binary and unsupported encodings are not indexed as text.

### 13.5 Scanner behavior

Use streaming traversal and a bounded queue. Do not load every file and its contents into memory.

Initial parser concurrency:

```text
min(max(logicalCpuCount - 1, 1), 4)
```

This is a starting point and must be benchmarked on supported laptops and VDIs.

### 13.6 Parser registry

```text
ParserRegistry
+-- TypeScriptParserAdapter
+-- JavaScriptParserAdapter
+-- JavaParserAdapter
+-- JsonParserAdapter
+-- TextFallbackAdapter
```

Each adapter returns a common model:

```text
ParseResult
+-- language
+-- symbols[]
+-- dependencies[]
+-- chunks[]
+-- diagnostics[]
+-- parserVersion
```

A parser failure affects only that file. Store an error code and use a text-search fallback where safe.

### 13.7 Index records

```text
FileRecord
- workspaceId
- relativePath
- canonicalPathHash
- language
- contentHash
- byteSize
- modifiedAt
- indexedAt
- status
- parserVersion
- errorCode

SymbolRecord
- id
- workspaceId
- relativePath
- name
- qualifiedName
- kind
- startLine
- startColumn
- endLine
- endColumn
- parentSymbolId
- signature

DependencyRecord
- workspaceId
- sourcePath
- targetReference
- resolvedTargetPath
- kind
- sourceSymbolId

ChunkRecord
- id
- workspaceId
- relativePath
- symbolId
- startLine
- endLine
- contentHash
- searchableText
```

### 13.8 Incremental indexing

```text
Filesystem event
-> Normalize path
-> Validate containment
-> Debounce/coalesce
-> Re-evaluate ignore policy
-> Compute current hash
-> Skip unchanged content
-> Delete stale file records
-> Parse and index current content
-> Update dependency metadata
-> Publish status
```

Use a watcher debounce starting near 300 ms, then tune from measurement. Handle editor temp-file and delete/recreate save patterns. Perform a targeted reconciliation scan after internal multi-file writes.

### 13.9 Index versioning

Persist:

- database schema version
- index format version
- parser version per language
- application version
- ignore-policy version

Trigger a rebuild when incompatible versions change. Never silently read an incompatible index.

---

## 14. SQLite and Persistence

### 14.1 SQLite configuration

```text
journal_mode = WAL
foreign_keys = ON
busy_timeout = 5000
```

Expensive database activity should run through worker jobs or controlled batch operations, not latency-sensitive IPC handlers.

### 14.2 Logical tables

```text
schema_metadata
workspaces
workspace_settings
files
symbols
dependencies
chunks
chunks_fts
conversations
messages
work_requests
agent_jobs
agent_tool_events
context_manifests
change_sets
change_files
change_snapshots
history_events
integrations
application_settings
```

### 14.3 Storage separation

- **SQLite:** metadata and searchable index records.
- **Application data directory:** large snapshots, caches, logs, diagnostic bundles.
- **OS credential storage:** tokens and secrets.
- **Repository:** user-controlled source files only.

### 14.4 Repository pattern

All SQL remains inside `packages/database` repositories:

```text
WorkspaceRepository
FileIndexRepository
SymbolRepository
DependencyRepository
ConversationRepository
AgentJobRepository
ContextManifestRepository
ChangeSetRepository
HistoryRepository
SettingsRepository
```

### 14.5 Migrations

Number migrations:

```text
001_initial.sql
002_add_change_sets.sql
003_add_history_indexes.sql
004_add_context_manifest.sql
```

Rules:

- Run migrations in transactions when SQLite permits.
- Back up before destructive migration.
- Record application and schema compatibility.
- Fail with repair/reset guidance instead of continuing with a partially migrated database.
- Never silently downgrade.

---

## 15. Search Architecture

### 15.1 V1 search layers

1. Path/file-name search.
2. Text search using SQLite FTS5.
3. Symbol search.
4. Dependency-neighbor expansion.
5. Optional active-file and recent-file ranking.

### 15.2 Result model

```text
SearchResult
- type: PATH | TEXT | SYMBOL
- relativePath
- line
- column
- preview
- symbolName
- score
- matchReason
```

### 15.3 Ranking baseline

```text
Exact qualified symbol
> Exact symbol
> Symbol prefix
> Exact path segment
> Path fuzzy match
> Text match
> Dependency neighbor
> Recency/active-file boost
```

Every query must support cancellation, result limits, pagination/continuation, keyboard navigation, and click-to-file/line behavior.

---

## 16. Context Engine

### 16.1 Context pipeline

```text
Normalized WorkRequest
-> Intent/keyword/symbol extraction
-> Active selection inclusion
-> Path/text/symbol retrieval
-> Dependency-neighbor expansion
-> Git-change relevance
-> Conversation relevance
-> Deduplication
-> Deterministic ranking
-> Sensitive/excluded-content filter
-> Token/byte budget selection
-> Context Manifest
```

### 16.2 Candidate sources

- User-selected files or ranges.
- Active editor file and selection.
- Exact file/symbol references in request text.
- Symbol search.
- FTS text search.
- Import/dependency neighbors.
- Related tests and configuration.
- Git-modified files when relevant.
- Previous conversation references.

### 16.3 Context manifest

```text
ContextManifest
- id
- workspaceId
- workRequestId
- createdAt
- estimatedTokens
- files[]
  - relativePath
  - contentHash
  - selectedRanges[]
  - selectionReason
  - score
- excluded[]
  - relativePath
  - reason
```

The user must be able to inspect what project material is sent externally. Source context must be bounded and filtered; never transmit the entire repository by default.

---

## 17. Authentication and Session Design

### 17.1 Recommended protocol

Use OIDC/OAuth 2.0 Authorization Code flow with PKCE through the system browser.

```text
Electron
-> system browser
-> enterprise identity provider
-> validated redirect/deep link
-> authorization code
-> token exchange
-> secure session
```

### 17.2 Token handling

- Keep access tokens in memory where feasible.
- Store refresh tokens only in OS credential storage.
- Never store tokens in localStorage, sessionStorage, Redux persistence, plain files, or SQLite.
- Validate token expiry at startup.
- Refresh before protected operations when necessary.
- Clear local session and credentials on logout.
- Include authenticated user identity in audit events.

### 17.3 Authentication gates

Protect:

- application routes
- preload operations
- IPC handlers
- remote calls
- change application
- diagnostic export where user data is involved

UI route guards alone are not authorization.

---

## 18. Request Provider Architecture

Normalize all request sources:

```text
WorkRequest
- id
- provider: JIRA | AZURE_DEVOPS | CUSTOM
- externalId
- title
- description
- acceptanceCriteria[]
- metadata
- sourceUrl
- fetchedAt
```

Provider contract:

```text
RequestProvider
- configure(config)
- authenticate()
- validate()
- searchRequests(query)
- getRequest(id)
- getStatus()
- refresh()
- disconnect()
```

Implement `CustomRequestProvider` first so the complete AI flow is not blocked by external integration setup. Then add JIRA and Azure DevOps adapters.

Credentials never leave the main process. The renderer sees only masked account metadata and connection status.

---

## 19. Enterprise Network Layer

The central network adapter must support:

- system proxy detection
- manual HTTP/HTTPS proxy
- no-proxy list
- custom CA certificate bundles
- request timeout
- `AbortSignal` cancellation
- retry policy limited to safe/idempotent requests
- correlation headers
- sanitized network logs
- connectivity diagnostics

Never disable TLS verification as a workaround.

---

## 20. AI Agent Contract

### 20.1 Structured request

```text
AgentRequest
- schemaVersion
- operationId
- user
- workspace
  - id
  - detectedLanguages
  - detectedFrameworks
- workRequest
- contextManifest
- context[]
- requestedOperation (GENERATE_TESTS | UPDATE_TESTS)
- targetFramework (PLAYWRIGHT_JS_TS | SELENIUM_JAVA | REST_ASSURED_JAVA)
- capabilities
```

### 20.2 Structured response

```text
AgentResponse
- schemaVersion
- requestId
- summary
- analysis
- references[]
- proposal
  - title
  - description
  - files[]
    - operation: CREATE | UPDATE | DELETE
    - relativePath
    - proposedContent or validated patch
    - explanation
```

The desktop must not parse arbitrary markdown code fences to determine repository mutations. Validate the complete server response before creating a `ChangeSet`.

### 20.3 Agent lifecycle

```text
QUEUED
-> PREPARING_CONTEXT
-> SUBMITTING
-> RUNNING
-> RECEIVING_RESULT
-> VALIDATING
-> COMPLETED

Any active state -> CANCELLING -> CANCELLED
Any active state -> FAILED
```

Each job contains:

- job ID
- workspace ID
- user ID
- operation ID
- status/stage
- measurable progress
- start/end time
- cancellation token
- structured error
- related request, conversation, and ChangeSet IDs

---

## 21. Agent Tool and Permission Model

Local capabilities are registered tools, not raw Node modules.

Example tools:

```text
workspace.listFiles
workspace.readFile
workspace.getMetadata
search.findText
search.findSymbol
index.getDependencies
git.getStatus
git.getDiff
changes.createProposal
```

Permission classes:

| Class     | Examples                                      | V1 policy                                 |
| --------- | --------------------------------------------- | ----------------------------------------- |
| Read      | file read, directory list, search, Git status | Auto-allow only inside workspace          |
| Propose   | create ChangeSet                              | Allow; no disk mutation                   |
| Write     | create/update/delete file                     | Require review and explicit apply         |
| External  | provider/network call                         | Require configured integration and policy |
| High risk | push, deploy, any command/shell execution     | Deny in V1                                |

V1 has no command execution; users run generated tests outside the application.

Every invocation records tool name, sanitized parameters, job ID, timing, outcome, and error code. Do not record source content or credentials in routine tool logs.

---

## 22. ChangeSet and Safe Mutation

### 22.1 Fundamental flow

```text
AI proposal
-> Schema validation
-> Path validation
-> ChangeSet
-> Original hash capture
-> Diff review
-> User decision
-> Conflict check
-> Transactional apply
-> Re-index
-> History
```

### 22.2 Models

```text
ChangeSet
- id
- workspaceId
- workRequestId
- conversationId
- agentJobId
- title
- description
- status
- createdAt
- reviewedAt
- appliedAt
- files[]

ChangeFile
- id
- changeSetId
- relativePath
- previousRelativePath
- operation
- reviewDecision
- applyStatus
- originalHash
- proposedHash
- patch
- validationErrors[]
```

### 22.3 Status model

```text
DRAFT
-> READY_FOR_REVIEW
-> IN_REVIEW
-> PARTIALLY_APPROVED
-> APPROVED
-> APPLYING
-> APPLIED

READY_FOR_REVIEW / IN_REVIEW -> REJECTED
APPLYING -> APPLY_FAILED
APPLIED -> REVERTED
```

### 22.4 Conflict detection

Before writing an existing file:

```text
SHA-256(current bytes) == originalHash
```

If false:

- do not overwrite
- mark `CONFLICTED`
- show original/current/proposed states
- offer regenerate, discard, or manual resolution

### 22.5 Transactional multi-file apply

1. Validate every accepted path.
2. Validate all original hashes.
3. Create durable rollback snapshots in app data.
4. Stage new data in temporary files.
5. Flush and close temporary files.
6. Atomically replace/create target files where supported.
7. Process approved deletions only after preconditions pass.
8. If any write fails, restore already modified files from snapshots.
9. Resume/reconcile the watcher.
10. Re-index changed paths.
11. Record the final result.

Never rely on rollback data held only in memory.

### 22.6 Revert

Validate the current post-apply hash before restoring original content. If the user changed the file after application, do not overwrite it automatically.

Possible outcomes:

- fully reverted
- partially reverted
- conflict detected
- already absent/changed

Never recursively delete a directory from an AI proposal in V1.

---

## 23. Git Adapter

Use the installed Git CLI through a controlled adapter.

```text
GitAdapter
- detect()
- version()
- isRepository()
- root()
- branch()
- status()
- diff()
- diffFile()
```

Execution rules:

- Use `spawn(executable, args, { cwd })`.
- Validate `cwd` against the active workspace.
- Never interpolate user input into a shell string.
- Apply timeouts and cancellation.
- Bound stdout/stderr capture.
- Normalize stable error codes.
- Do not mutate Git credentials.

Denied agent operations in V1:

```text
git push
git push --force
git reset --hard
git clean -fd
git branch -D
credential mutation
```

---

## 24. Renderer and UX Architecture

### 24.1 Feature structure

```text
feature/
+-- api/
+-- components/
+-- hooks/
+-- store/
+-- types/
+-- routes/
+-- tests/
+-- index.ts
```

### 24.2 State ownership

**TanStack Query**

- workspace metadata
- index status
- history pages
- integration status
- search results where caching helps
- ChangeSet details
- agent job status

**Redux Toolkit**

- active workspace ID
- selected file
- open editor tabs
- panel visibility and dimensions
- active request ID
- selected ChangeSet ID
- current conversation ID

**React local state**

- dialogs
- menus/popovers
- temporary form input
- local selection

**SQLite/settings service**

- recent workspaces
- durable preferences
- history
- index metadata
- integration metadata excluding secrets

### 24.3 Major UI components

```text
ApplicationShell
PrimaryNavigation
ProjectSwitcher
FileExplorer
EditorTabs
SourceViewer
DiffViewer
SearchPanel
RequestSelector
ChatPanel
ContextManifestPanel
AgentProgressPanel
ChangeSetList
ChangeReviewPanel
HistoryTimeline
IntegrationCard
SettingsPage
StatusBar
ProblemDetailsDialog
```

### 24.4 Monaco standards

Wrap Monaco in application components instead of using it directly in many features. Centralize:

- theme registration
- model URI generation
- model creation/disposal
- source language mapping
- read-only behavior
- large-file fallback
- diff layout preference
- external-change indicators

Leaked Monaco models cause significant memory growth; model lifecycle tests are required.

---

## 25. Logging, Audit, and Diagnostics

### 25.1 Logging

Use Winston with structured fields:

```text
timestamp
level
component
operationId
workspaceId (opaque)
jobId
durationMs
event
errorCode
```

Never log:

- access/refresh tokens
- authorization headers
- cookies
- credentials
- `.env` content
- private keys
- complete source files
- full prompts containing source/secrets

Use a centralized redaction service.

### 25.2 Correlation

Propagate one `operationId` through:

```text
Renderer -> IPC -> Application Service -> Worker/Integration -> Agent API -> ChangeSet -> History
```

### 25.3 Audit events

Categories:

```text
AUTH
PROJECT
INDEX
REQUEST
AGENT
CHANGE
COMMAND
INTEGRATION
SECURITY
UPDATE
```

History is append-oriented and contains entity IDs and sanitized metadata, not source code.

### 25.4 Diagnostics export

A user-controlled bundle may contain:

```text
diagnostics.zip
+-- app-info.json
+-- system-info.json
+-- index-summary.json
+-- integrations.json
+-- recent-errors.json
+-- logs/
```

Pipeline:

```text
Collect -> Sanitize -> Secret scan -> Show contents -> Explicit export
```

---

## 26. Error Handling

### 26.1 Application error model

```text
AppError
- code
- userMessage
- technicalMessage
- operationId
- retryable
- details
- cause
```

Only sanitized fields reach the renderer.

### 26.2 Error categories

```text
AuthenticationError
WorkspaceError
FilesystemError
IndexError
ParserError
SearchError
AgentError
ChangeError
GitError
IntegrationError
NetworkError
DatabaseError
UpdateError
```

### 26.3 Stable codes

```text
AUTH_REQUIRED
AUTH_EXPIRED
WORKSPACE_NOT_FOUND
WORKSPACE_ACCESS_DENIED
PATH_OUTSIDE_WORKSPACE
FILE_NOT_FOUND
FILE_TOO_LARGE
UNSUPPORTED_ENCODING
GIT_NOT_AVAILABLE
GIT_COMMAND_FAILED
INDEX_CANCELLED
INDEX_FAILED
PARSER_FAILED
AGENT_CANCELLED
AGENT_FAILED
CHANGE_CONFLICT
CHANGE_APPLY_FAILED
REVERT_CONFLICT
INTEGRATION_NOT_CONFIGURED
INTEGRATION_AUTH_FAILED
NETWORK_UNAVAILABLE
PROXY_CONFIGURATION_INVALID
DATABASE_MIGRATION_FAILED
UPDATE_VERIFICATION_FAILED
```

React branches on codes, never parsed message text.

---

## 27. Testing Standards

### 27.1 Unit tests with Vitest

Mandatory areas:

- canonical path containment
- symlink handling
- ignore priority
- file eligibility and size thresholds
- hashing
- request normalization
- parser result mapping
- search ranking
- context ranking and budgeting
- ChangeSet transitions
- conflict detection
- permission decisions
- error normalization

### 27.2 React tests

Use React Testing Library for:

- authentication states
- file tree actions
- search states and navigation
- request selection
- agent progress and cancellation
- context manifest
- ChangeSet review
- integration forms
- settings validation
- empty/error/offline/stale states

Test user-visible behavior rather than component internals.

### 27.3 Infrastructure integration tests

Use real temporary directories and real SQLite databases for:

- workspace opening
- scanner and ignore behavior
- migrations
- indexing and incremental updates
- watcher reconciliation
- Git adapter timeout/error behavior
- ChangeSet application
- partial-failure rollback
- revert conflict
- credential abstraction using platform-safe test doubles

### 27.4 Electron E2E with Playwright

Golden flow:

```text
Launch
-> test authentication
-> open fixture repository
-> observe file tree
-> wait for index readiness
-> search and open file
-> select request
-> start agent task
-> receive ChangeSet
-> review and accept selected files
-> apply
-> verify disk
-> inspect history
-> revert
-> verify restoration
```

### 27.5 Security tests

Maintain `tests/security` containing:

- `../` and encoded traversal
- symlink/junction escape
- malformed/oversized IPC
- unknown IPC channel
- unauthorized IPC sender
- command argument injection
- malicious external navigation
- deep-link injection
- malicious repository prompt instructions
- secret context leakage
- log redaction
- stale proposal application
- snapshot tampering
- update-signature failure

### 27.6 Accessibility

Use:

```text
eslint-plugin-jsx-a11y
axe-core
@axe-core/playwright
```

Manually validate keyboard navigation for project open, search, tree navigation, editor tabs, dialogs, changes, and settings. Target WCAG 2.2 AA behavior.

### 27.7 Fixture repositories

Maintain:

```text
ts-small
react-app
playwright-project
java-maven
java-selenium
java-restassured
mixed-monorepo
symlink-security
secrets-security
malformed-project
```

---

## 28. Performance and Resource Standards

### 28.1 Reference sizes

- Small: fewer than 1,000 eligible files.
- Medium: 1,000-10,000 eligible files.
- Large: 10,000-50,000 eligible files.

Repositories beyond validated limits must show a warning and permit narrower indexing scope.

### 28.2 Initial engineering targets

- App shell visible: approximately 3 seconds.
- First-level file tree: approximately 2 seconds after folder selection.
- Typical local text file open: under 300 ms.
- Indexed path search: under 200 ms.
- Cancellation acknowledgment: approximately 1 second.
- Renderer remains responsive during indexing.

Validate on supported enterprise laptops and VDI profiles before converting them into committed product SLAs.

### 28.3 Resource controls

- bounded scanner, parser, DB, and AI queues
- backpressure from worker pools
- streaming traversal
- database batch writes
- no full-repository content held in memory
- capped logs and child-process output
- virtualized UI lists
- cancellation of superseded search
- optional pause/throttle under system pressure

Track startup, time-to-tree, initial/incremental indexing, search p50/p95, peak memory/CPU, database growth, context-build time, apply time, and renderer responsiveness.

---

## 29. CI/CD Quality Gates

### 29.1 Pull request pipeline

```text
Install with frozen lockfile
-> Dependency integrity
-> Format check
-> Lint
-> Typecheck
-> Unit tests
-> Renderer tests
-> Integration tests
-> Security tests
-> Build
-> Package smoke test
```

### 29.2 Nightly pipeline

```text
Complete E2E
Large-repository benchmark
Dependency scan
CodeQL
Long-running indexing test
Memory-growth test
Installer smoke test
```

### 29.3 Release pipeline

```text
Tag
-> Clean reproducible build
-> Full test suite
-> Package
-> Generate SBOM
-> Security/malware scan
-> Code sign
-> Publish internal channel
-> Installation smoke test
-> Promotion approval
-> Beta
-> Stable
```

### 29.4 Supply-chain controls

- committed lockfile
- protected main/release branches
- CODEOWNERS for security-sensitive areas
- Renovate or Dependabot
- CodeQL
- secret scanning
- dependency review
- SBOM
- signing keys only in protected CI/release infrastructure
- artifact checksums and signed update metadata

---

## 30. Packaging, Signing, and Updates

### 30.1 Platform order

Recommended V1 priority:

1. Windows x64.
2. Windows ARM64 only if required.
3. macOS arm64/x64 when supported.
4. Linux after package/distribution requirements are defined.

### 30.2 Signing

- Windows: Authenticode.
- macOS: Apple Developer ID signing and notarization.

Developers do not need production signing credentials locally.

### 30.3 Update channels

```text
internal
beta
stable
```

Update state:

```text
CHECKING
AVAILABLE
DOWNLOADING
READY
FAILED
```

Every update includes semantic version, signature, release notes, schema compatibility, and minimum upgrade version. Do not silently downgrade data or index schemas. Allow postponement of non-critical updates and define a separate mandatory security-update policy.

---

## 31. Required ADRs

Create:

```text
ADR-001 Electron desktop runtime
ADR-002 Main/preload/renderer trust boundaries
ADR-003 Typed IPC and Zod validation
ADR-004 Monorepo structure
ADR-005 SQLite and better-sqlite3
ADR-006 Tree-sitter parser architecture
ADR-007 Worker-based indexing
ADR-008 Deterministic search before semantic search
ADR-009 Context selection and manifest
ADR-010 OIDC/OAuth PKCE authentication
ADR-011 OS credential storage
ADR-012 Versioned AI API contract
ADR-013 Agent tool registry and permissions
ADR-014 ChangeSet review before mutation
ADR-015 Transactional apply and snapshot recovery
ADR-016 Git CLI restrictions
ADR-017 Logging and redaction
ADR-018 Proxy/custom CA network architecture
ADR-019 Signed update mechanism
ADR-020 Telemetry and privacy
```

Each ADR includes Status, Context, Decision, Alternatives, Consequences, Security implications, and Operational implications.

---

## 32. Development Phases and Exit Criteria

> The phase list below is a summary. The authoritative phase plan, scope, durations, and milestones are in `app-development-timelines.md`; if they differ, the timelines document wins.

### Phase 0: Engineering foundation

Deliver:

- single package with enforced layer boundaries (monorepo split deferred until a second runtime needs it)
- npm
- strict TypeScript
- lint/format/pre-commit hooks (no enforced commit message format)
- Vitest baseline
- Electron/React/Vite/MUI shell
- CI and dependency scanning
- ADR process

Exit:

```text
npm install
npm run lint
npm run typecheck
npm test
npm run build
npm run package
```

all succeed from a clean checkout.

### Phase 1: Secure Electron platform

Deliver:

- isolated main/preload/renderer
- BrowserWindow hardening
- typed validated IPC
- operation IDs
- structured errors and Winston logging
- navigation/deep-link policy
- diagnostics foundation

Exit: renderer has no Node, filesystem, child-process, raw IPC, database, or credential access.

### Phase 2: Authentication

Deliver:

- OIDC/OAuth PKCE flow
- secure session manager
- OS credential storage
- refresh/expiry/logout
- route and IPC guards

Exit: launch/login, restart restoration, expiration, re-authentication, and logout are tested.

### Phase 3: Workspace and viewer

Deliver:

- folder selection
- canonical path security
- recent projects
- lazy tree
- file reader
- Monaco source viewer
- binary/large-file handling
- Git detection

Exit: a real repository is safely explorable without complete indexing.

### Phase 4: Discovery

Deliver scanner metadata for languages, frameworks, build tools, package managers, test frameworks, and key configurations. Do not execute repository code.

### Phase 5: Indexing

Deliver:

- SQLite schema and migrations
- Tree-sitter registry
- symbol/chunk/dependency extraction
- workers
- progress/cancellation
- watcher/incremental indexing
- reconciliation

Exit: modifying one file re-indexes only affected records and one parser failure does not break the workspace.

### Phase 6: Search and context

Deliver path, FTS text, and symbol search, ranking, pagination, cancellation, dependency expansion, context ranking, budgeting, sensitive-content filtering, and manifest.

Exit: representative technical tasks produce expected files/symbols within the configured context budget.

### Phase 7: Request sources

Implement common `WorkRequest`, then Custom, JIRA, and ADO providers. Exit when all produce the same internal model.

### Phase 8: AI integration

Deliver versioned client/contracts, authentication, timeout, cancellation, retry policy, structured response validation, context manifest transmission, and audit events.

### Phase 9: Conversation experience

Deliver messages, context attachments, request selector, progress, references, cancellation, retry, context preview, and links to generated ChangeSets.

### Phase 10: Change review

Deliver ChangeSet state machine, original hashes, Monaco diff, file-level accept/reject, accept/reject all, validation warnings, and conflict display. No writes yet.

### Phase 11: Apply and recovery

Deliver snapshots, staging, atomic replacement, multi-file rollback, conflict check, watcher reconciliation, re-index, history, and safe revert.

Exit: forced failures at each apply step restore a known repository state.

### Phase 12: History and audit

Connect authentication, workspace, index, request, agent, changes, integration, security, and update events.

### Phase 13: Enterprise integrations

Deliver JIRA/ADO production authentication, proxy, custom CA, network diagnostics, Git/IDE adapters, and secure credential lifecycle.

### Phase 14: Settings and policy

Deliver General, Appearance, Editor, Project, Indexing, Agent, Integration, Network, Privacy, and Advanced settings. Security policy cannot be disabled as a user preference.

### Phase 15: Hardening

Run threat-model review, penetration testing, secret-leak tests, large-repository benchmarks, VDI tests, proxy/CA tests, upgrade/migration tests, crash-recovery tests, accessibility review, and installer verification.

### Phase 16: Release candidate

Feature freeze. Permit only P0/P1, security, data-loss, and release-blocking fixes. Re-run the production golden path and upgrade/rollback tests.

---

## 33. Implementation Backlog Order

```text
01 Repository/tooling
02 Electron security shell
03 IPC/contracts
04 Logging/errors
05 Authentication
06 Workspace boundaries
07 Project import
08 Explorer/viewer
09 Git awareness
10 SQLite/migrations
11 Scanner
12 Ignore policies
13 Tree-sitter parsers
14 Indexer/workers
15 Watcher/incremental indexing
16 Search
17 Context engine
18 Custom request provider
19 Agent API
20 Conversation/chat
21 ChangeSet
22 Diff review
23 Transactional apply
24 Revert
25 History
26 JIRA
27 Azure DevOps
28 Proxy/custom CA
29 Diagnostics
30 Updates
31 Performance hardening
32 Security hardening
33 Packaging/signing
34 Pilot
35 V1 release
```

AI integration intentionally follows repository intelligence, security boundaries, and deterministic context construction.

---

## 34. CONTRIBUTING Rules

1. React cannot access Node.js.
2. Renderer cannot call raw IPC.
3. Every IPC payload is runtime validated.
4. Every privileged IPC sender is validated.
5. Every path is checked against the canonical workspace.
6. Repository content is untrusted data.
7. Secrets never enter renderer persistence.
8. Secrets and source do not enter routine logs.
9. AI never writes files directly.
10. Every AI write becomes a ChangeSet.
11. Every existing-file write validates an original hash.
12. Every multi-file application has durable rollback.
13. Expensive work never blocks Electron main.
14. Every long operation supports cancellation.
15. Integration code is behind adapters.
16. Provider-specific request shapes never escape providers.
17. Database access is behind repositories.
18. Search/index failures degrade locally.
19. Security policy is not a user preference.
20. Production Electron upgrades require complete regression testing.
21. Signed releases are produced only from CI.
22. New dependencies require ownership, license, security, size, and maintenance review.
23. New IPC channels require a contract, runtime schema, authorization rule, and tests.
24. New mutation paths require conflict, rollback, audit, and security tests.

---

## 35. Definition of Done

A feature is done only when:

- functional acceptance criteria pass
- strict typecheck and lint pass
- unit/integration/component tests are present
- applicable security tests pass
- cancellation and error states are handled
- logging is structured and redacted
- accessibility is checked
- performance impact is measured for indexing/search/UI-heavy changes
- documentation and ADRs are updated
- telemetry/audit behavior is intentionally defined
- no credentials or source content are introduced into logs
- package/build/installer behavior is tested where relevant

V1 is done when:

- signed supported installers are reproducible
- authenticated project/index/search/request/agent/change/history flows work end to end
- no AI path bypasses ChangeSet review
- path, symlink, IPC, secret, and update security tests pass
- representative large repositories remain usable
- failed/cancelled jobs recover cleanly
- transactional apply and revert survive external edits and induced failures
- migrations and update compatibility are validated
- diagnostic exports are sanitized
- golden-path Playwright coverage passes on release builds
- internal, beta, and stable update procedures are documented and tested

---

## 36. Production Golden Path

```text
Install
-> Launch
-> Authenticate
-> Import repository
-> Show explorer immediately
-> Index in background
-> Explore/search project
-> Select JIRA/ADO/custom request
-> Build and preview context manifest
-> Submit dual context
-> Receive validated structured proposal
-> Create ChangeSet
-> Review file diffs
-> Accept/reject files
-> Revalidate hashes
-> Apply transactionally
-> Re-index affected files
-> Record history
-> Revert safely
-> Restart
-> Recover correct state
```

---

## 37. Final Architecture Boundary

Optimize the application around:

```text
Repository Intelligence
-> Requirement Context
-> Context Selection
-> AI Generation
-> Structured ChangeSet
-> Human Review
-> Transactional Apply
-> Validation
-> Traceability
-> Recovery
```

The conversation view is one interaction surface for submitting requests and viewing results; it is not a general Q&A chat. The real product is the controlled lifecycle from a tracked requirement and understood repository to a reviewed, safe, traceable, and reversible implementation.

---

## 38. Source Documents Consolidated

This implementation document consolidates and expands the following project documents:

- `app-architecture-overview.md`
- `app-management-overview.md`
- `app-overview.md`

It also incorporates the complete engineering blueprint developed for repository structure, coding standards, indexing libraries, secure Electron design, delivery phases, quality gates, packaging, and enterprise hardening.
