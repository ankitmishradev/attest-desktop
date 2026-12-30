# Roadmap

Master checklist for the whole product, from foundation to release. Phases follow [Development timelines](../docs/app-development-timelines.md), which holds the detail behind each item.

- Tick `[x]` as soon as an item is merged to `main`.
- The task being worked on right now lives in [CURRENT.md](./CURRENT.md). When it is finished, tick the items here, then reset it from [TEMPLATE.md](./TEMPLATE.md).
- Add new work under the phase it belongs to. Do not create a second list.

**Now:** Phase 0, wiring the renderer scaffold (theme, router, app shell) and then the test foundation.

## Overview

| Phase | Focus                                           | Days | Status      |
| ----- | ----------------------------------------------- | ---- | ----------- |
| 0     | Architecture finalization and engineering setup | 5    | In progress |
| 1     | Electron foundation, security and IPC           | 7    | In progress |
| 2     | Authentication and secure session               | 6    | Not started |
| 3     | Workspace, project import and file explorer     | 8    | Not started |
| 4     | Database and local persistence                  | 5    | Not started |
| 5     | Project discovery, scanner and ignore engine    | 8    | Not started |
| 6     | Tree-sitter parsing and repository indexing     | 15   | Not started |
| 7     | Incremental indexing, file watcher and workers  | 8    | Not started |
| 8     | Search and repository intelligence              | 7    | Not started |
| 9     | Context engine (test-aware)                     | 11   | Not started |
| 10    | Request architecture and custom request flow    | 5    | Not started |
| 11    | AI agent integration and test-generation UI     | 10   | Not started |
| 12    | ChangeSet and review                            | 8    | Not started |
| 13    | Safe apply, snapshot, rollback and revert       | 9    | Not started |
| 14    | History, audit and Git integration              | 6    | Not started |
| 15    | JIRA and Azure DevOps integration               | 9    | Not started |
| 16    | Settings, proxy, certificates and diagnostics   | 7    | Not started |
| 17    | Testing, security and performance hardening     | 11   | Not started |
| 18    | UX, code and architecture improvement           | 7    | Not started |
| 19    | Packaging, signing, updates and release         | 7    | Not started |

---

## Phase 0: Architecture and engineering foundation

**Done when:** a clean checkout runs `npm install`, `lint`, `typecheck`, `test`, `build` and `package`.

### Repository and tooling

- [x] Single npm package with layer boundaries enforced by ESLint
- [x] Root scripts, strict TypeScript configuration and path aliases
- [x] Electron, electron-builder, Vite, React and TypeScript bootstrapped
- [x] Separate builds for main, preload and renderer
- [ ] Separate build for workers
- [x] ESLint (type-aware), Prettier, Husky, lint-staged, pre-commit and pre-push hooks
- [x] CI workflow, release workflow and Node version pinned in `.nvmrc`
- [x] Branching, commit message and Git tag conventions documented

### Renderer stack

- [x] MUI, Emotion and React Router dependencies installed
- [x] MUI theme source (palette, variables, custom theme helpers, type augmentation)
- [ ] Theme wired into the app (`ThemeProvider`, light and dark switching)
- [ ] React Router set up (`createHashRouter`, layout route, not-found route)
- [ ] Renderer folder structure (app shell, providers, error boundary)

### Renderer building blocks (scaffold)

- [x] Core component library in `src/components/core` (buttons, inputs, list, misc, typography)
- [x] Icon set in `src/components/icons`
- [x] Form hook `useForm` with field-level `initialValue` and validators
- [x] `useClipboard` hook
- [x] Config modules in `src/config` (global, labels, measurements). Backend URLs and environment settings live in `electron/`, not the renderer.
- [x] VS Code-style `AppShell` with resizable panes
- [x] Redux Toolkit store with a layout slice, `useSlice` and `usePane`
- [x] Typed desktop client (`src/services/desktop`) and TanStack Query hooks (`src/hooks/desktop`)
- [x] ESLint layer, barrel and import-depth rules; `npm run check:cycles`
- [ ] Fix remaining lint and type errors in the scaffold (line endings, `validators.ts` `no-base-to-string`)
- [ ] Fix `@/pages` and `@/access/*` imports in `src/routes` (aliases are `@/src/*`)
- [ ] Add `.env.example` for main-process settings (backend URL and API version) when the backend client is built

### Testing foundation

- [ ] Vitest
- [ ] React Testing Library
- [ ] Playwright baseline
- [ ] `npm test` script wired into CI

### Architecture decisions

- [ ] ADR: Electron
- [ ] ADR: IPC
- [ ] ADR: single package versus monorepo
- [ ] ADR: SQLite
- [ ] ADR: Tree-sitter
- [ ] ADR: workers
- [ ] ADR: authentication
- [ ] ADR: ChangeSet

---

## Phase 1: Electron foundation, security and IPC

**Done when:** every feature can plug into one secure path: React, preload API, IPC, handler, service.

### Done

- [x] BrowserWindow hardening: `contextIsolation`, `sandbox`, `webSecurity`, no `nodeIntegration`
- [x] Content Security Policy without `unsafe-inline`, served over the `app://` protocol
- [x] Navigation policy, `window.open` denied, external URL host allowlist
- [x] Single-instance lock and app lifecycle
- [x] Secure preload with `contextBridge` and a typed `window.api`
- [x] IPC sender validation (main frame, app origin only)
- [x] Zod contracts for `app`, `shell`, `system` and `window`
- [x] Centralized errors (`BaseError`, typed subclasses, `toIpcError`)
- [x] Per-channel rate limiting and handler timeouts
- [x] Electron fuses and ASAR integrity
- [x] Code signing configuration for packaged builds

### Remaining

- [ ] `OperationContext` and `operationId` carried through IPC
- [ ] Vitest tests: untrusted sender, invalid input, duplicate channel, error redaction
- [ ] Tests that the renderer cannot reach Node, `fs`, `child_process`, raw `ipcRenderer` or SQLite
- [ ] Add CI secrets `WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`, `MAC_CSC_LINK`, `MAC_CSC_KEY_PASSWORD`
- [ ] Security remediation check: security tests, `npm run build`, packaged-app check
- [ ] Decide the public API name: code uses `window.api`, the docs say `window.desktop`

Contracts for the remaining channel groups (`auth`, `workspace`, `files`, `index`, `search`, `requests`, `agent`, `changes`, `history`, `integrations`, `settings`, `diagnostics`, `updates`) are added in the phase that implements them.

---

## Phase 2: Authentication and secure session

**Done when:** every business API starts behind an authentication guard.

- [ ] `AuthenticationService`, `OidcClient`, `SessionManager`, `CredentialStore`, `AuthenticationGuard`
- [ ] OAuth 2.0 / OIDC with Authorization Code and PKCE through the system browser
- [ ] Deep-link and callback handling
- [ ] Access token lifecycle, refresh, expiry and logout
- [ ] Tokens kept out of localStorage, SQLite, persisted state and logs
- [ ] Main process owns tokens and backend API calls; renderer gets only a safe profile (name, role, permissions)
- [ ] RBAC: renderer route guards for UX only, permission checks in main-process IPC handlers and the backend
- [ ] Authentication guard around IPC
- [ ] UI: login, callback progress, session expired, failure, logout
- [ ] Tests: fresh login, restart restores session, refresh, refresh failure, logout clears credentials

## Phase 3: Workspace, project import and file explorer

**Done when:** a user can log in, import a project, browse it and open a file.

- [ ] `WorkspaceService`: open, close, get, list recent, restore
- [ ] Path security module: canonical and real paths, `..`, symlinks, junctions, drive normalization, workspace containment
- [ ] Lazy-loaded file explorer, no full scan before showing the tree
- [ ] Monaco wrapper, models, language detection, read-only viewer, tabs and model disposal
- [ ] Handle text, binary, large, unsupported encoding and missing files
- [ ] Git detection: installed, repository, root, current branch
- [ ] Tests for path security and explorer

## Phase 4: Database and local persistence

**Done when:** all persistent modules share one repository and transaction architecture.

- [ ] SQLite with `better-sqlite3`: WAL, `foreign_keys = ON`, `busy_timeout = 5000`
- [ ] `DatabaseManager`, `MigrationRunner`, `TransactionManager`
- [ ] `WorkspaceRepository` and `SettingsRepository`
- [ ] Interfaces for file index, symbol, dependency, conversation, agent job, ChangeSet and history repositories
- [ ] Versioned migrations and stored `schemaVersion`, `applicationVersion`, `indexVersion`
- [ ] Native module packaging verified
- [ ] Tests on real temporary databases: creation, migration, rollback, corrupt database, restart

## Phase 5: Project discovery, scanner and ignore engine

**Done when:** the app can say what kind of project this is without running its code.

- [ ] `RepositoryScanner`, `FileEligibilityService`, `FileClassifier`, `IgnorePolicy`, `ProjectDiscoveryService`
- [ ] Support `.gitignore`, `.agentignore`, application and security exclusions
- [ ] Detect languages: TypeScript, JavaScript, Java, JSON
- [ ] Detect frameworks and tooling: React, Vite, Playwright, Selenium, REST Assured, TestNG, JUnit, Maven, Gradle, Node
- [ ] Locate test directories, page objects and fixtures
- [ ] Always exclude `.git`, `node_modules`, `dist`, `build`, `coverage`, `target` and sensitive files (`.env`, keys, credentials)
- [ ] Size policy: index up to 1 MB, text-only up to 5 MB, skip above and binary
- [ ] Tests on large and malformed repositories

## Phase 6: Tree-sitter parsing and repository indexing

**Done when:** structural repository intelligence persists across restarts.

- [ ] `ParserRegistry` with TypeScript, JavaScript, Java, JSON and text fallback adapters
- [ ] Extract language, symbols, ranges, imports, dependencies, chunks, diagnostics and content hash
- [ ] Tables: `files`, `symbols`, `dependencies`, `chunks`, `index_jobs`, `index_errors`, plus query indexes
- [ ] Structure-aware chunking with bounded line-range fallback
- [ ] File lifecycle: discovered, queued, parsing, indexed, failed, stale
- [ ] A malformed file becomes `PARSER_FAILED` without failing the whole index
- [ ] Parser and dependency resolution tests

## Phase 7: Incremental indexing, file watcher and workers

**Done when:** a repository is indexed once and then kept in sync without full rescans.

- [ ] `WorkerPool` with scanner, parser, index writer and context workers
- [ ] Worker protocol: request, progress, result, error, cancel
- [ ] Concurrency `min(max(cpus - 1, 1), 4)`, then benchmark
- [ ] Watcher pipeline with debounce around 300 ms: add, edit, rename, delete, bursts, editor temp files
- [ ] Targeted reconciliation after applying a ChangeSet
- [ ] Start, pause, cancel, restart and rebuild indexing
- [ ] Concurrency and watcher tests

## Phase 8: Search and repository intelligence

**Done when:** the app can answer "where is this implemented?" locally.

- [ ] `PathSearch`, `TextSearch` (SQLite FTS5), `SymbolSearch`, `DependencyQuery`
- [ ] Deterministic ranking: qualified symbol, symbol, prefix, path, text, dependency neighbor
- [ ] Search UI: box, categories, symbol info, snippets, file and line navigation, keyboard support
- [ ] Cancel stale queries while typing
- [ ] Target under 200 ms for indexed lookups
- [ ] Ranking tuned against real repositories

## Phase 9: Context engine (test-aware)

**Done when:** the app selects the right code for the AI instead of sending arbitrary files.

- [ ] `ContextService` with candidate retriever, ranker, dependency expander, secret filter, token budget manager, manifest builder
- [ ] Candidates from active file, selection, mentioned files and symbols, search, dependencies, related tests, Git changes, recent conversation
- [ ] Test-aware context: framework, existing tests, page objects, fixtures, conventions
- [ ] Deterministic scoring and a configurable budget
- [ ] Sensitive-file filtering applied again
- [ ] Manifest records file, range, hash, reason, rank, exclusion reason, token estimate
- [ ] UI to inspect what will be shared with the AI
- [ ] Scenario tests that measure context precision

## Phase 10: Request architecture and custom request flow

**Done when:** the full AI input pipeline works without JIRA or Azure DevOps.

- [ ] `WorkRequest`, `RequestProvider`, `RequestService` and the normalized contract
- [ ] `CustomRequestProvider`
- [ ] UI: request selector, title, description, acceptance criteria, validation
- [ ] Project and request flow into the context engine and manifest

## Phase 11: AI agent integration and test-generation UI

**Done when:** repository plus requirement produces a structured AI proposal.

- [ ] `AgentClient`, `AgentService`, `AgentJobRepository`, `ConversationRepository`
- [ ] Versioned `AgentRequest` and `AgentResponse` contracts with schema validation
- [ ] Job lifecycle: queued through completed, plus cancelled and failed
- [ ] Timeout, retry, cancellation, streaming (if supported), normalized errors
- [ ] Target framework selection: Playwright JS/TS, Selenium Java, REST Assured
- [ ] UI: conversations, request and context attachment, progress, cancel, retry, file references, manifest view
- [ ] Never derive file changes from Markdown; use structured proposals only

## Phase 12: ChangeSet and review

**Done when:** AI changes are reviewable and selectable, and nothing is written to disk yet.

- [ ] `ChangeSetService`, `ChangeFile`, `ChangeValidator`, `ChangeSetRepository`
- [ ] States: draft, ready for review, in review, partially approved, approved, rejected
- [ ] Capture original hash, proposed hash, path, operation, explanation
- [ ] Monaco diff review: new, modified, deleted, file switcher, accept, reject, accept all, reject all, warnings
- [ ] Confirm no write path from an AI proposal to disk exists in this phase

## Phase 13: Safe apply, snapshot, rollback and revert

**Done when:** requirement to AI to review to apply to recover works safely.

- [ ] `ChangeApplyService`, `SnapshotService`, `ConflictDetector`, `RollbackCoordinator`, `RevertService`
- [ ] Pipeline: validate paths and hashes, snapshot all files, temp writes, apply, rollback on failure, verify, re-index, record history
- [ ] SHA-256 conflict detection, never overwrite automatically
- [ ] Atomic replacement where supported
- [ ] Revert checks post-apply hashes and keeps later user edits
- [ ] Failure injection: after first write, after second write, during delete, rename, snapshot and re-index

## Phase 14: History, audit and Git integration

**Done when:** every important operation is traceable.

- [ ] `HistoryService` and `HistoryRepository`, append-oriented
- [ ] Event categories: auth, project, index, request, agent, change, command, integration, security, update
- [ ] Link request, agent job, context manifest, ChangeSet, apply and revert
- [ ] Git adapter: status, branch, diff, diffFile, root, version, using `spawn` with argument arrays
- [ ] History timeline and detail UI

## Phase 15: JIRA and Azure DevOps integration

**Done when:** switching between Custom, JIRA and ADO does not change the downstream pipeline.

- [ ] `JiraRequestProvider`: configuration, auth, validation, search, get issue, acceptance criteria, source URL
- [ ] `AzureDevOpsRequestProvider` on the same normalized contract
- [ ] Credentials stored in OS credential storage
- [ ] UI: connect, configure, validate, account, disconnect, error and expired states
- [ ] Handle 401/403, timeout, proxy, unreachable host, expired credentials, malformed response, rate limiting

## Phase 16: Settings, proxy, certificates and diagnostics

**Done when:** the app is supportable in enterprise environments.

- [ ] Settings: general, appearance, editor, project, indexing, agents, integrations, network, privacy, advanced
- [ ] Separate user preferences from security policy
- [ ] Network: system and manual proxy, `NO_PROXY`, custom CA, connectivity tests for AI, JIRA and ADO
- [ ] Sanitized `diagnostics.zip`: collect, redact, secret scan, preview, export

## Phase 17: Testing, security and performance hardening

**Done when:** behavior outside ideal conditions is understood.

- [ ] Security tests: traversal, symlink and junction escape, malformed, unauthorized and oversized IPC, navigation, deep-link and Git argument injection, secret and log leakage, stale ChangeSet, snapshot corruption
- [ ] Performance benchmarks at under 1,000, up to 10,000 and up to 50,000 files
- [ ] Recovery tests: kill during indexing, AI, review and apply; invalid DB; repository moved or deleted; Git missing; offline
- [ ] Java fixtures: `java-maven`, `java-selenium`, `java-restassured`
- [ ] Playwright golden path end to end
- [ ] Accessibility: automated checks and keyboard validation

## Phase 18: UX, code and architecture improvement

**Done when:** the product is maintainable, performant and release-ready.

- [ ] Performance tuning: parser concurrency, transactions, FTS, ranking, workers, Monaco models, re-renders, virtualized lists
- [ ] Architecture cleanup: dependencies, service responsibilities, duplicate contracts, IPC surface, queries, errors, logging, worker lifecycle, subscriptions
- [ ] UX pass over the full journey from open project to history
- [ ] Code quality: duplication, weak types, large classes, naming, missing tests, dead code
- [ ] Index quality on real repositories: ignore rules, symbols, dependencies, ranking

## Phase 19: Packaging, signing, updates and release

**Done when:** a signed, installable, upgradeable V1 exists.

- [ ] Windows x64 packaging, icons, metadata, installer, artifact naming
- [ ] Authenticode signing with protected CI credentials
- [ ] Update channels (internal, beta, stable) and update states
- [ ] Upgrade test: migration, index compatibility, settings and session retained
- [ ] Release pipeline: tag, build, test, package, SBOM, security scan, sign, publish, install smoke test
- [ ] Final golden path on the packaged app: install, login, import, index, search, request, context, AI, review, apply, history, revert, restart, upgrade
- [ ] macOS signing and notarization (later)
