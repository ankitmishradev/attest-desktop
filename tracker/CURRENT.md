# Current task: Renderer core setup

> Reset this file from [TEMPLATE.md](./TEMPLATE.md) when the task is finished.
> Tick the finished items in [ROADMAP.md](./ROADMAP.md) first.

|         |                                                                         |
| ------- | ----------------------------------------------------------------------- |
| Roadmap | Phase 0: Renderer stack (MUI and theme, React Router, folder structure) |
| Branch  | `feature/react-core-setup`                                              |
| Status  | In progress: structure, store and desktop client done; wiring pending   |
| Started | 2026-12-29                                                              |

## Goal

Give the renderer a real application skeleton (theme, routing, providers, error handling, folder structure) so later phases add features instead of reworking the base.

## Scope

**In scope**

- MUI and a theme
- React Router with a placeholder route set
- App shell: layout, providers and an error boundary
- Renderer folder structure under `src/`

**Out of scope**

- Authentication UI (Phase 2)
- File explorer and Monaco (Phase 3)
- Vitest and React Testing Library (separate task, Phase 0 testing foundation)
- Any new IPC channel

## Tasks

- [x] Add MUI, Emotion and React Router dependencies
- [x] Add theme source (palette, variables, helpers, light and dark)
- [x] Add core components, icons, `useForm`, `useClipboard` and config modules (scaffold)
- [x] Reorganise `src/` into `components`, `hooks/<area>`, `services/desktop`, `store`, `layout`, `theme`, `config`
- [x] Build the VS Code-style `AppShell` (resizable left, right and bottom panes)
- [x] Redux Toolkit store: slice and feature registries, `useSlice`, layout slice with persistence listener
- [x] Typed desktop client (`services/desktop`) and TanStack Query hooks (`hooks/desktop`)
- [x] Import and barrel rules in ESLint, `check:cycles` (madge) and README section
- [x] lint-staged runs ESLint and Prettier on staged files (`.lintstagedrc.json`)
- [ ] Clean up the scaffold: Prettier line endings, `validators.ts` lint, `src/routes` imports
- [ ] Wire `AppShell` to `usePane` (hide closed panes, save size on pointer release) and call `loadLayout` at startup
- [ ] Add a typed `settings` IPC contract, main handler and preload exposure; replace the stub `SettingsService`
- [ ] Wire the theme with `ThemeProvider` and a light/dark switch
- [ ] Add a hash router with a placeholder home and not-found route
- [ ] Add an error boundary
- [ ] Show app and platform info through `desktop.app.getInfo()` to prove the IPC path from the UI
- [ ] Confirm the CSP allows MUI styles without `unsafe-inline`
- [ ] Add `.env.example` and gitignore `.env`

## Design notes

- The renderer stays free of Electron and Node imports. It talks to the main process only through `window.api` (ESLint enforces this).
- Keep `src/` aliases as `@/src/*`.

## Open questions

- [x] **Q1:** Which router type fits the `app://` protocol?
  - Options: `HashRouter`, `BrowserRouter` with a protocol fallback to `index.html`
  - Recommendation: `HashRouter` unless the protocol handler already serves `index.html` for unknown paths
  - Answer: `createHashRouter`. Reload works without a protocol fallback. Pending your final confirmation.
- [ ] **Q2:** How does MUI inject styles under the strict CSP?
  - Options: Emotion with a CSP nonce, static CSS extraction, allow `unsafe-inline` for styles
  - Recommendation: nonce through the protocol handler, because `unsafe-inline` was removed on purpose
  - Answer: _pending_
- [x] **Q3:** Which client state library?
  - Options: Redux Toolkit, Zustand, React context only for now
  - Answer: Redux Toolkit (the blueprint standard), with TanStack Query for calls to the main process
- [x] **Q4:** Keep the target folder names from the blueprint?
  - Answer: no. The renderer is `src/` with `components`, `hooks/<area>`, `services/desktop`, `store`, `layout`, `theme`, `config`. The app is desktop only, so there is no client/server split.

## Decisions

| Date       | Decision                                                                                       | Reason                                                           |
| ---------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| 2026-12-29 | Form defaults are field-level (`initialValue` on `FieldConfig`); no hook-level `initialValues` | Matches the original intent; one source of truth                 |
| 2026-12-29 | Hash router for in-app navigation                                                              | No server to answer deep links on reload                         |
| 2026-12-29 | Main process owns tokens and backend API calls                                                 | Keeps tokens out of the renderer; CSP stays `connect-src 'self'` |
| 2026-12-29 | Sign-in through the system browser (OAuth Authorization Code with PKCE)                        | App never sees passwords (Phase 2)                               |
| 2026-12-29 | RBAC enforced in the main process and backend; renderer guards are UX only                     | Renderer code can be bypassed                                    |

## Testing and done criteria

- [ ] `npm run check` passes
- [ ] `npm run build` passes
- [ ] App starts with `npm run dev` and renders the shell with no console or CSP errors
- [ ] Unknown routes show the not-found page
- [ ] A thrown render error shows the error boundary instead of a blank window

## Notes and links

- Roadmap: [Phase 0](./ROADMAP.md#phase-0-architecture-and-engineering-foundation)
- Blueprint renderer layout: `docs/app-development-blueprint.md`, section 6
