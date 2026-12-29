# AI Test Gen Desktop Application V1 - Architecture Overview

> **About this document:** The architectural definition of V1: product vision, scope, personas, process architecture (renderer, preload, main, workers), functional requirements, the local agent services, indexing, change management and safety, IPC contract, codebase and React structure, persistence, integrations, security, error handling, performance, offline behavior, logging, packaging, testing, delivery plan, acceptance criteria, key decisions, and risks. It explains _what_ is built and _why_; exact stack, standards and package rules are in the Development Blueprint.
>
> **About the software:** AI Test Gen is an authenticated Electron desktop application (React/TypeScript UI, Electron main process, worker-based local services, SQLite) for test engineers. It indexes a local project to produce source code context, combines it with request context from a custom prompt, JIRA or Azure DevOps (the dual-context model), and submits both to a server AI agent that proposes Playwright, Selenium Java, or REST Assured test changes. Proposals become reviewed ChangeSets that are applied transactionally with conflict detection, snapshots, history and revert. Local services are deterministic, all AI reasoning runs on the server, and V1 has no command execution.

**Scope:** Electron desktop application, React user interface, local agents, local project intelligence, change review, history, and desktop integrations  
**Out of scope:** Remote backend architecture, AI/cloud agent services, billing, and organization administration. Local agents are deterministic services; all AI reasoning runs on the server.

---

## 1. Executive Summary

The V1 product is a secure desktop application for authenticated users to import local software projects, integrate requests from JIRA, ADO, or custom sources, explore files, index source code, build project context, interact with AI agents using dual contexts (source code + user request), review proposed code changes, accept or reject changes, view history, and manage developer-tool integrations.

The application enforces authenticated access and operates exclusively with the dual-context model: an imported project (source code context) paired with a user request (user request context from JIRA, ADO, or custom input).

The application will use:

- **Electron** for the desktop runtime and operating-system integration.
- **React and TypeScript** for the renderer user interface.
- **Vite** for development and renderer builds.
- **Monaco Editor** for source and diff viewing.
- **Electron Main Process** as the secure coordination layer.
- **Preload scripts and typed IPC** as the only bridge between the renderer and privileged desktop capabilities.
- **Worker threads or child processes** for CPU-intensive local agents and indexing.
- **SQLite** for local metadata, indexes, history, and durable application state.
- **Git CLI** through a controlled adapter for repository operations.
- **OS credential storage** for secrets and integration credentials.
- **Authentication service** for user account verification and access control.

The core V1 lifecycle is:

> Authenticate User → Import Project → Scan → Index → Provide Request Context → Chat/Run Agent with Dual Contexts → Review Proposed Changes → Accept or Reject → Apply Safely → Re-index → Record History → Revert if required

The desktop must remain usable without a remote service for indexing and exploration. Project exploration, indexing, search, Git inspection, change review, and local history are desktop responsibilities. AI agent processing for change generation runs on the server and receives both source code context and user request context.

---

## 2. Product Vision

### 2.1 Vision

Provide authenticated test engineers with a controlled desktop workspace that understands a local repository and integrates requests from external sources (JIRA, ADO, or custom input), enabling AI-assisted test generation and updates without bypassing user review. The application strictly operates with dual contexts: source code and user request.

### 2.2 Business goals

1. Enforce authenticated access for all users to ensure security and accountability.
2. Reduce the time required to understand unfamiliar or large repositories.
3. Integrate requests from JIRA, ADO, and custom sources into the workspace.
4. Provide repository-aware assistance using indexed project context combined with specific user request context.
5. Make every generated change inspectable before it reaches the working tree.
6. Preserve local control over source code, credentials, and command execution.
7. Provide traceability for agent activity, authenticated users, and accepted changes.
8. Support common enterprise desktop constraints such as proxies, custom certificates, restricted networks, and controlled software updates.

### 2.3 V1 success criteria

V1 is successful when an authenticated user can:

1. Install and launch the signed application.
2. Authenticate with their account credentials.
3. Import a local Git or non-Git project.
4. See files immediately while indexing continues in the background.
5. Search files, text, and indexed symbols.
6. Integrate a request from JIRA, ADO, or provide a custom prompt.
7. Submit the request along with relevant project context to the AI agent.
8. Receive a structured proposal containing one or more file changes based on both the source code context and the user request.
9. Review diffs and accept or reject each file.
10. Apply accepted changes without overwriting externally modified files.
11. View project and agent history with authentication details.
12. Revert an applied change set.
13. Configure integrations, indexing exclusions, proxy settings, privacy options, and agent permissions.

### 2.4 Product principles

- **Authentication required:** No access without valid credentials.
- **Dual-context requirement:** Agents receive and work with both source code context and user request context.
- **User approval before mutation:** Agents propose; users decide.
- **Local-first project intelligence:** Scanning and indexing happen locally.
- **Least privilege:** The renderer never receives unrestricted filesystem, shell, or process access.
- **Fast initial access:** Opening a project must not wait for complete indexing.
- **Incremental processing:** Re-index only files affected by filesystem changes.
- **Transparent operation:** Show what the agent is doing and what data it uses.
- **Recoverability:** Applied changes must be traceable and reversible.
- **Deterministic services before AI:** Scanning, parsing, search, Git, patching, and validation should be deterministic components.

---

## 3. Scope

### 3.1 In scope for V1

- User authentication and account management.
- Electron application shell and lifecycle.
- React and TypeScript UI.
- Project import through local folder selection.
- Recently opened projects.
- File explorer and source viewer.
- Text, path, and symbol search.
- Local repository scanning and indexing.
- Incremental indexing and filesystem watching.
- Framework and language discovery.
- Project context construction.
- Integration with JIRA, ADO, and custom request sources.
- Request submission with dual contexts (source code + user request).
- AI agent communication and change proposal UI.
- Agent progress, cancellation, and error handling.
- Proposed change sets.
- File-level accept and reject.
- Accept all and reject all.
- Safe change application with conflict detection.
- Local history and change rollback.
- Git repository status and diff inspection.
- Desktop integration settings.
- Profile/preferences stored locally.
- Proxy and custom certificate configuration.
- Secure credential storage.
- Desktop logging and diagnostics.
- Signed builds and controlled update channels.

### 3.2 Deferred after V1

- Hunk-level accept/reject.
- Multi-root workspaces.
- Real-time collaborative editing.
- Autonomous Git push, pull request creation, or deployment.
- Unrestricted terminal access for agents.
- Plugin marketplace.
- Distributed or remote agent execution.
- Full language-server replacement.
- Built-in source-control client covering every Git operation.
- Autonomous background code modification.
- Cloud repository mirroring.

### 3.3 Explicitly out of scope

- Java backend design.
- Python service design.
- Command execution (tests/build/lint) from within the application.
- Cloud deployment architecture.
- Server databases and server APIs.
- Organization-level tenancy, billing, roles, and subscriptions.

---

## 4. Target Users and Primary Use Cases

### 4.1 Personas

#### Test automation engineer

- Locates application flows and existing tests in the project.
- Generates or updates Playwright (JavaScript/TypeScript), Selenium (Java), and REST Assured (Java) API test proposals.
- Reviews new test files and modifications.

Test engineers are the only primary persona in V1; developers are a secondary, future audience.

### 4.2 Major use cases

| ID    | Use case              | V1 outcome                                                    |
| ----- | --------------------- | ------------------------------------------------------------- |
| UC-01 | Import a project      | Workspace opens and scanning starts                           |
| UC-02 | Browse project files  | Lazy file tree and source viewer are available                |
| UC-03 | Search repository     | File, text, and symbol results are shown                      |
| UC-04 | Select a request      | Custom, JIRA, or ADO request is combined with project context |
| UC-05 | Generate/update tests | Server agent creates a structured change set of test files    |
| UC-06 | Review proposal       | User sees original and proposed content in a diff             |
| UC-07 | Accept/reject         | Selected files are approved or rejected                       |
| UC-08 | Apply changes         | Approved files are written after conflict validation          |
| UC-09 | View history          | User sees agent runs, changes, and workspace events           |
| UC-10 | Revert changes        | Application restores the recorded prior state                 |
| UC-11 | Configure integration | Credentials/settings are securely saved and validated         |
| UC-12 | Work offline          | Local exploration, indexing, history, and search continue     |

---

## 5. High-Level Architecture

```mermaid
flowchart TB

     APP["Electron Desktop App"]

    AUTH["Authentication Layer<br/><br/>• User Login<br/>• Credential Management<br/>• Session Management"]

    CHECK{"Authentication Valid?"}

    UI["Renderer: React + TypeScript<br/><br/>• Project / Explorer / Viewer / Chat<br/>• Changes / History<br/>• Integrations<br/>• Profile / Settings<br/>• Request Context: JIRA / ADO / Custom<br/>• Dual-Context Submission"]

    IPC["Typed Preload API / IPC<br/><br/>• Secure Renderer-to-Main communication<br/>• Typed desktop APIs"]

    MAIN["Electron Main Process<br/><br/>• Window / Security / IPC<br/>• Files / Git / Storage / Jobs<br/>• Credentials / Updates / Logging<br/>• Integration Adapters<br/>• Authentication Service<br/>• Request Submission<br/>• Context Builder"]

    AI["Server"]

    RUNTIME["Local Agent Runtime<br/><br/>• Workers / Child Processes<br/>• Scan / Parse / Index<br/>• Search / Context<br/>• Change Processing<br/>• Dual-Context Processing"]

    STORAGE["Local Persistence<br/><br/>• SQLite + App Data<br/>• Project Index<br/>• History / Settings<br/>• Workspace Metadata<br/>• User Sessions / Authentication"]

    PROJECT["Local Project<br/><br/>• Filesystem<br/>• Git Repository"]

    SOURCE["Source Code Context<br/><br/>• Project structure<br/>• Indexed source knowledge<br/>• Relevant code context"]

    REQUEST["User Request Context<br/><br/>• JIRA Issue<br/>• ADO Work Item<br/>• Custom Prompt"]

    DUAL["Dual-Context Submission<br/><br/>• Source Code Context<br/>• User Request Context"]

    REVIEW["Review Proposals<br/><br/>• View proposed changes<br/>• Review analysis<br/>• Accept / reject individual files"]

    APPROVE{"Approved?"}

    APPLY["Apply & Record<br/><br/>• Apply approved changes<br/>• Update local project<br/>• Record in history<br/>• Link to originating request"]


    AUTH --> CHECK

    CHECK -->|No / Expired| AUTH
    CHECK -->|Yes| UI

    UI -->|"Typed API"| IPC
    IPC -->|"Secure IPC"| MAIN

    MAIN --> RUNTIME
    MAIN --> STORAGE

    RUNTIME --> PROJECT

    PROJECT -->|"Scan / Parse / Index"| SOURCE

    UI -->|"JIRA / ADO / Custom"| REQUEST

    SOURCE --> DUAL
    REQUEST --> DUAL

    DUAL --> MAIN

    REVIEW --> APPROVE

    APPROVE -->|Reject| DUAL
    APPROVE -->|Accept| APPLY

    APPLY --> PROJECT
    APPLY --> STORAGE

    MAIN -->|"Submit dual context"| AI
    AI -->|"Proposed changes + analysis"| MAIN

    MAIN --> IPC
    IPC --> UI
    UI --> REVIEW

    classDef auth fill:#FFF3E0,stroke:#E67E22,stroke-width:2px,color:#222
    classDef interface fill:#EAF3FF,stroke:#3478C7,stroke-width:2px,color:#222
    classDef core fill:#F1EAFE,stroke:#7651C9,stroke-width:2px,color:#222
    classDef local fill:#E9F8EF,stroke:#369B5F,stroke-width:2px,color:#222
    classDef context fill:#FFF9E6,stroke:#C89D25,stroke-width:2px,color:#222
    classDef remote fill:#FDECF4,stroke:#C94C7C,stroke-width:2px,color:#222
    classDef decision fill:#FFF3E8,stroke:#D97706,stroke-width:2px,color:#222
    classDef final fill:#E9F8EF,stroke:#259653,stroke-width:2px,color:#222

    class AUTH auth
    class UI,IPC interface
    class MAIN core
    class RUNTIME,STORAGE,PROJECT local
    class SOURCE,REQUEST,DUAL,REVIEW context
    class AI remote
    class CHECK,APPROVE decision
    class APPLY final

    style APP fill:transparent,stroke:#555,stroke-width:2px
```

The journey begins when a user launches the **Electron Desktop Application** and signs in. The authentication layer validates the user and establishes a secure session before access to the application is provided.

Once authenticated, the user imports a local project into the application. The project remains on the user's machine and can be explored directly through the desktop interface. Behind the scenes, the **Local Agent Runtime** scans and parses the project, builds an index, and creates a searchable understanding of the codebase. This becomes the **Source Code Context** that can later be provided to AI.

The user then defines what they want to achieve. This request may come from a **JIRA issue**, an **Azure DevOps work item**, or a **custom prompt** entered directly in the application. This forms the second part of the picture, the **User Request Context**.

At this point, the application has both sides of the problem:

**What do we have?**  
The source code and knowledge of the local project.

**What do we want to do?**  
The selected JIRA issue, Azure DevOps work item, or user-provided request.

The desktop application brings these together as a **Dual Context**, selecting the relevant project information and combining it with the user's request. The Electron Main Process coordinates this interaction and securely submits the prepared context to the **Server AI Agent**.

The Server AI Agent does not work on the codebase in isolation. It receives both the request and the supporting source-code context, analyzes them together, and determines what changes are required. It then returns its analysis along with the proposed code changes to the desktop application.

Importantly, these changes are **not automatically applied**.

They are first presented to the user for review. The user can inspect the proposed changes, understand which files will be affected, and accept or reject changes before anything is written back to the local project.

Once approved, the application applies the selected changes to the local project. The activity is recorded in local history and linked back to the request that initiated it, whether that request originated from JIRA, Azure DevOps, or a custom prompt.

The complete journey therefore becomes:

**Authenticate → Import Project → Understand Codebase → Select Request → Build Dual Context → Submit to AI → Generate Proposal → Human Review → Apply Changes → Record History**

This architecture keeps the **local codebase and user workflow under the control of the desktop application**, while using the **Server AI Agent for intelligent analysis and change generation**. Most importantly, the user remains the final decision-maker before any AI-generated change is applied.

### 5.1 Process responsibilities

#### Authentication Layer

Manages user identity and access control:

- User login with account credentials.
- Session token management.
- Authentication state verification.
- Secure credential storage.
- Token refresh and expiration handling.
- Logout and session cleanup.

No other component can proceed without valid authentication.

#### Renderer process

Owns presentation and user interaction only:

- Navigation and layouts.
- File tree rendering.
- Viewer tabs.
- Request context interface (JIRA, ADO, custom prompts).
- Chat/submission interface.
- Change-review UI.
- History, integrations, profile, and settings screens.
- View-specific state.

It must not directly access Node.js, filesystem, Git, shell, SQLite, or credentials.

#### Preload layer

Provides a minimal, typed, versioned interface to approved desktop capabilities. It performs basic argument validation and delegates to IPC.

#### Electron Main Process

Acts as the trusted application coordinator:

- Creates and manages windows.
- Enforces authentication checks before any operation.
- Registers IPC handlers.
- Enforces workspace boundaries.
- Coordinates project, Git, agent, storage, integration, and authentication services.
- Manages worker lifecycle and cancellation.
- Handles secure storage, updates, deep links, logs, and OS interactions.
- Collects source code context and user request context.
- Submits dual-context requests to the server AI agent.

#### Agent workers

Perform expensive or isolated tasks:

- Repository scanning.
- Parsing and symbol extraction.
- Dependency analysis.
- Index creation.
- Search ranking.
- Context selection (source code context building).
- Change validation.
- Request context preparation (from JIRA, ADO, or custom input).

The Electron Main Process must remain responsive and must not execute full-project indexing synchronously.

#### Server AI Agent

Processes dual-context requests:

- Receives source code context (indexed project information).
- Receives user request context (from JIRA, ADO, or custom prompts).
- Analyzes both contexts together.
- Generates proposed changes.
- Returns structured proposals to the desktop application.

The server agent never receives requests without both required contexts.

---

## 6. User Experience and Information Architecture

### 6.1 Main application frame

```text
┌────────────────────────────────────────────────────────────────────┐
│ App Header                  Project | Branch | Agent Status | User │
├──────┬──────────────────────┬──────────────────────────────────────┤
│ Nav  │ Context Side Panel   │ Main Workspace                       │
│      │                      │                                      │
│      │ File tree/search     │ Editor / Diff / Chat / History       │
│      │ Changes/results      │                                      │
├──────┴──────────────────────┴──────────────────────────────────────┤
│ Index Status | Git Status | Current Job | Connectivity | Problems │
└────────────────────────────────────────────────────────────────────┘
```

### 6.2 Primary navigation (authenticated users only)

1. **Project** – Import and manage projects
2. **Search** – Find files, text, and symbols
3. **Requests** – Manage JIRA, ADO, and custom request sources
4. **Chat** – Submit requests with dual context
5. **Changes** – Review and manage proposed changes
6. **History** – View activity and audit trail
7. **Integrations** – Configure JIRA, ADO, and other integrations
8. **Profile** – User account and preferences
9. **Settings** – Application configuration

### 6.3 Global states

The app shell must visually communicate:

- Not authenticated.
- Authentication in progress.
- Authentication failed.
- Authenticated but no project selected.
- Project opening.
- Initial scan running.
- Index partially available.
- Index ready.
- Index stale or failed.
- Request context available (JIRA/ADO/custom).
- Dual context ready (source code + request).
- Agent running, waiting, completed, failed, or cancelled.
- Files changed externally.
- Offline or integration unavailable.
- Update available.
- Current authenticated user and session status.

---

## 7. Authentication and Access Control

### 7.1 Authentication requirement

**All users must authenticate before accessing any application features.**

#### Authentication flow

```text
Launch Application
  ↓
Display Login Screen
  ↓
User Enters Credentials
  ↓
Validate Against Auth Service
  ↓
Create Session Token
  ↓
Store Securely (OS Credential Storage)
  ↓
Proceed to Main Application
```

#### Session management

- Tokens must be securely stored using OS credential storage.
- Tokens must be validated on application startup.
- Expired tokens must trigger re-authentication.
- Logout must clear all session data and tokens.
- All authenticated actions must include the user identity in audit logs.

### 7.2 Dual-context requirement

**All AI agent requests require both contexts:**

1. **Source Code Context** – From the imported and indexed project
2. **User Request Context** – From JIRA, ADO, or custom input

The application must enforce that neither context alone is sufficient. Requests cannot be submitted without both.

#### Context validation

Before submitting a request to the server AI agent:

- Verify that a project is imported and indexed.
- Verify that a request context is provided (JIRA issue, ADO work item, or custom prompt).
- Collect relevant source code context based on the request.
- Package both contexts into a single submission.
- Reject submissions missing either context.

---

## 8. Functional Requirements

### 8.1 Project import and lifecycle

#### User functions

- Select a local folder using the operating-system folder picker.
- Open a recently used project.
- Remove a project from the recent list without deleting local files.
- Re-scan or rebuild the project index.
- Close the current workspace.

#### Import sequence

```text
Select Folder
  → Resolve canonical path
  → Validate read permission
  → Detect repository root
  → Detect Git metadata
  → Create or load workspace record
  → Load first-level file tree
  → Start background scan
  → Detect languages/frameworks
  → Build/update indexes
  → Start filesystem watcher
  → Mark workspace ready
```

#### Requirements

- File tree must appear before deep indexing finishes.
- Workspace identity should be based on canonical root path plus repository identity where available.
- The app must not copy the repository into application storage.
- Removed/unavailable folders must be handled without crashing startup.
- Opening the same canonical path must reuse the existing local workspace record.

### 8.2 File explorer

Capabilities:

- Lazy directory expansion.
- Expand/collapse all within reasonable limits.
- File and folder icons based on type.
- Git and agent-change decorations.
- Active-file selection.
- Refresh folder/project.
- Reveal current file in the tree.
- Copy relative path and absolute path.
- Open in system file manager.
- Respect excluded and ignored content.

Recommended status decorations:

| Badge | Meaning                   |
| ----- | ------------------------- |
| M     | Git-modified              |
| A     | Git-added                 |
| D     | Git-deleted               |
| U     | Git-untracked             |
| AI    | Proposed by agent         |
| ●     | Modified since last index |
| !     | Indexing or read problem  |

The initial V1 file explorer should be read-oriented. Direct rename/delete/create from the explorer may be added only when filesystem transaction and confirmation behavior are complete.

### 8.3 Source viewer

Use Monaco Editor in read-only mode initially.

Required features:

- Syntax highlighting.
- Line numbers.
- Word wrap preference.
- Find within file.
- Copy selection.
- Multiple tabs.
- Dirty/external-change indicator.
- Large-file warning and fallback text viewer.
- Binary-file detection.
- Open file at a referenced line/range.

### 8.4 Diff viewer

Use Monaco Diff Editor.

Required features:

- Side-by-side and inline layout options.
- Original and proposed content.
- Added, deleted, and modified line markers.
- File-level accept and reject actions.
- Conflict warning when the current file no longer matches the proposal base.
- Read-only proposal review.

### 8.5 Search

V1 search layers:

1. **Path search** for file and folder names.
2. **Text search** across eligible text files.
3. **Symbol search** across indexed classes, functions, methods, components, types, and interfaces.

Search result requirements:

- Relative file path.
- Matching line and preview.
- Result category.
- Click-to-open navigation.
- Keyboard navigation.
- Cancellation of a previous search when a new query starts.
- Result limits and continuation for large result sets.

Potential post-V1 layer:

- Semantic search using local or approved embedding infrastructure.

### 8.6 Request context and dual-context submission

The application provides interfaces for JIRA, ADO, and custom request input.

#### Request source integration

Users can:

- Connect JIRA and Azure DevOps accounts.
- Browse and select issues/work items.
- Import requirement documents or paste custom prompts.
- View request details alongside project context.

#### Dual-context submission

Before submitting a request to the AI agent:

1. User selects or provides a request.
2. User selects relevant project context (files, areas, components).
3. Application validates both contexts are present.
4. Application submits source code context + user request context to the server AI agent.
5. User receives proposed changes based on both contexts.

This prevents the application from being used as a general-purpose chatbot—requests always require project context to be meaningful.

### 8.7 Chat and agent interaction

The chat section is a request-driven workspace for test generation. It is not a Q&A interface: every submission requires both source code context and request context.

Supported V1 intents:

- Generate new tests (Playwright JS/TS, Selenium Java, REST Assured API tests).
- Update or fix existing tests.
- Propose multi-file test changes (tests, page objects, fixtures, test data).

Code-explanation, code-location, summarization, and general refactoring intents are not supported in V1. Users locate code through Search and the file explorer.

Message features:

- User and agent messages.
- File/line references.
- Context attachments.
- Active-file attachment.
- Selected-code attachment.
- Progress events.
- Cancel action.
- Retry on recoverable failure.
- Link from a message to its generated change set.

A response that proposes file modifications must create a `ChangeSet`; it must not write files directly.

### 8.8 Changes section

The Changes section is the approval boundary between generated proposals and the working tree.

Required V1 actions:

- List pending change sets.
- Open a change set.
- Display summary, origin, timestamp, and affected files.
- Review each file diff.
- Accept file.
- Reject file.
- Accept all eligible files.
- Reject all remaining files.
- Apply accepted files.
- Cancel/discard a pending change set.

Supported change operations:

- `CREATE`
- `UPDATE`
- `DELETE`
- `RENAME` may be deferred unless atomic rename handling is complete.

### 8.9 History section

History includes:

- Project opened/closed.
- Scan/index events.
- Agent runs.
- Change sets created.
- Files accepted/rejected.
- Change sets applied.
- Reverts.
- Integration connection/validation events without secrets.

Filters:

- All.
- Agent.
- Changes.
- Project/index.
- Integrations.

History item actions:

- View details.
- Reopen conversation.
- Open related change set.
- View applied diff.
- Revert when still safe and eligible.

### 8.10 Integrations section

The desktop integration layer should use adapters instead of provider logic inside React components.

Candidate desktop integrations:

- Local Git executable.
- GitHub CLI as an optional helper, not the application identity source of truth.
- GitHub or GitHub Enterprise credentials where product scope allows.
- Azure DevOps credentials where product scope allows.
- Jira connection details where used by desktop workflows.
- IDE handoff, such as opening a file in Visual Studio Code.

Each adapter should expose common lifecycle operations:

- Configure.
- Validate.
- Connect/authenticate.
- Status.
- Refresh if applicable.
- Disconnect.
- Capabilities.

Credentials must be stored through OS-protected secure storage, never plain JSON, SQLite columns, Redux state persistence, or browser local storage.

### 8.11 Profile section

Profile combines the authenticated identity with local preferences.

Identity (read-only, from the authentication provider):

- Display name.
- Email.
- Session status.

Local preferences:

- Avatar preference.
- Preferred editor.
- Default project behavior.
- Privacy and telemetry preference.
- Clear local app data.

Identity fields cannot be edited in the desktop application.

### 8.12 Settings section

Recommended groups:

#### General

- Launch behavior.
- Recent project retention.
- Default project directory.
- Confirmation preferences.

#### Appearance

- Light/dark/system theme.
- UI density.
- Font size.

#### Editor

- Word wrap.
- Tab size.
- Minimap.
- Diff layout.

#### Indexing

- Auto-index on open.
- Follow `.gitignore`.
- Additional exclude patterns.
- Maximum indexed file size.
- File watcher debounce.
- Rebuild index.

#### Agents

- Maximum parallel jobs.
- Context budget.
- Automatic read-tool permission.
- Command-execution policy: disabled in V1 (no command execution).
- Change-application confirmations.

#### Integrations

- Git executable path.
- Preferred IDE.
- Provider connections.

#### Network

- System proxy.
- Manual HTTP/HTTPS proxy.
- No-proxy list.
- Custom CA certificates.
- Connection test.

#### Privacy

- Telemetry enablement.
- Diagnostic collection.
- Excluded sensitive paths.
- Context preview before external transmission, if an external model is ever configured.

#### Advanced

- Logs location.
- Export diagnostics.
- Developer tools availability.
- Reset local application state.

---

## 8A. Local Agent Architecture

### 8A.1 Design approach

"Local agents" are deterministic desktop services. They scan, parse, index, search, build context, inspect Git, validate, and apply changes. **All AI reasoning runs on the server.** No LLM runs locally in V1.

Do not implement one unrestricted agent that owns scanning, Git, context, and file mutation. Use focused services coordinated by an agent runtime.

```text
LocalAgentManager
├── Workspace Agent
├── Discovery Agent
├── Indexing Agent
├── Search Agent
├── Context Agent
├── Git Agent
├── Change Agent
└── Validation Agent
```

These names describe responsibilities. Components are normal services, not autonomous LLM loops.

### 8A.2 Workspace Agent

Responsibilities:

- Open/close workspaces.
- Resolve canonical root paths.
- Verify workspace containment.
- Manage workspace state.
- Coordinate watcher start/stop.
- Prevent operations after a workspace closes.

### 8A.3 Discovery Agent

Detects:

- Languages.
- Frameworks.
- Build systems.
- Test frameworks.
- Package managers.
- Important configuration files.
- Likely source, test, generated, and build directories.

Examples:

- `package.json` → Node.js project metadata.
- `vite.config.ts` → Vite.
- `playwright.config.ts` → Playwright.
- `pom.xml` → Maven.
- `build.gradle` → Gradle.
- `tsconfig.json` → TypeScript.

Discovery results are advisory metadata and must not execute repository scripts.

### 8A.4 Indexing Agent

Pipeline:

```text
Scanner
  → Ignore/Eligibility Filter
  → File Classifier
  → Language Detector
  → Parser
  → Symbol Extractor
  → Dependency Extractor
  → Chunk Builder
  → Index Writer
```

Responsibilities:

- Initial repository scan.
- Incremental re-index.
- Index deletion for removed files.
- Batch progress reporting.
- Pause, cancel, and resume/restart behavior.
- Parser failure isolation per file.

### 8A.5 Search Agent

Combines:

- Filename/path matching.
- Full-text matching.
- Symbol matching.
- Dependency-based expansion.
- Optional recency and active-file ranking.

Search should be deterministic and cancellable.

### 8A.6 Context Agent

Builds a bounded set of relevant repository content for a user request.

Proposed flow:

```text
User Query
  → Intent and keyword extraction
  → Active file/selection inclusion
  → Path, text, and symbol retrieval
  → Dependency-neighbor expansion
  → Git-change relevance
  → Conversation relevance
  → Deduplication
  → Ranking
  → Sensitive/excluded content filtering
  → Token/size budget selection
  → Context manifest
```

The Context Agent must produce a visible manifest containing:

- Included file paths.
- Included line ranges.
- Selection reason.
- Excluded content reason when policy removes an item.
- Total estimated context size.

### 8A.7 Git Agent

Uses a controlled Git adapter and supports:

- Repository detection.
- Current branch.
- Working-tree status.
- Diff retrieval.
- File status.
- Optional apply/revert verification.

V1 should not allow automatic push, force checkout, hard reset, credential mutation, or branch deletion.

### 8A.8 Change Agent

Responsibilities:

- Convert a proposal into a structured change set.
- Validate paths.
- Calculate original hashes.
- Generate or validate patches.
- Detect stale proposals.
- Coordinate safe application.
- Capture rollback data.

### 8A.9 Validation Agent

Performs non-destructive validation:

- Patch parses correctly.
- Target paths are within workspace.
- Current contents match original hashes.
- Proposed text encoding is supported.
- No protected/excluded file is modified without explicit approval.
- Proposed test files follow the project's detected test framework and conventions.

### 8A.10 Agent job lifecycle

```text
QUEUED
  → RUNNING
  → WAITING_FOR_USER
  → COMPLETED

RUNNING → FAILED
RUNNING → CANCELLING → CANCELLED
WAITING_FOR_USER → CANCELLED
```

Every job includes:

- Job ID.
- Workspace ID.
- Agent type.
- Status.
- Progress percentage where measurable.
- Current stage.
- Start/end timestamps.
- Cancellation token.
- Structured error.
- Related conversation/change-set IDs.

### 8A.11 Agent permission model

| Permission class | Examples                                      | Default V1 policy                         |
| ---------------- | --------------------------------------------- | ----------------------------------------- |
| Read             | Read file, list directory, search, Git status | Auto-allow inside workspace               |
| Propose          | Generate patch/change set                     | Allow, no disk mutation                   |
| Write            | Create/update/delete file                     | Require review and apply action           |
| External         | Network/API call                              | Require configured integration and policy |
| High risk        | Push, deploy, any command/shell execution     | Deny in V1                                |

V1 has no command execution. Users run generated tests outside the application.

### 8A.12 Tool registry

Agents interact with capabilities through a registry, not raw Node modules.

Example tools:

- `workspace.listFiles`
- `workspace.readFile`
- `workspace.getMetadata`
- `search.findText`
- `search.findSymbol`
- `index.getDependencies`
- `git.getStatus`
- `git.getDiff`
- `changes.createProposal`

Each tool invocation records:

- Tool name.
- Sanitized parameters.
- Agent job ID.
- Start/end time.
- Outcome.
- Error code.

File content and secrets should not be copied into routine logs.

---

## 9. Indexing Design

### 9.1 Ignore rules

Apply rules in this order:

1. Mandatory security exclusions.
2. Application-level exclusions.
3. Workspace `.agentignore`.
4. `.gitignore` when enabled.
5. Default build/generated exclusions.
6. File-size, binary, and unsupported-encoding checks.

Default exclusions should include:

```text
.git/
node_modules/
dist/
build/
coverage/
target/
.gradle/
.idea/
*.min.js
*.map
binary files
```

Sensitive candidates should be excluded or require explicit opt-in:

```text
.env
.env.*
*.pem
*.key
id_rsa
credentials files
secret stores
```

### 9.2 File eligibility

A file is indexable when:

- It resolves within the workspace.
- It is not excluded.
- It is a regular file or an approved symlink target inside the workspace.
- It is within configured size limits.
- It is text or has a supported parser.
- Its encoding is supported.

Recommended defaults:

- Fully parse source files up to approximately **1 MB**.
- Text-search-only fallback between **1 MB and 5 MB**.
- Skip files above **5 MB** unless explicitly opened.

These values must be configurable because generated clients, fixtures, and data files vary significantly.

### 9.3 Index records

#### Workspace file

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
```

#### Symbol

```text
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
```

#### Dependency

```text
DependencyRecord
- workspaceId
- sourcePath
- targetReference
- resolvedTargetPath
- kind
- sourceSymbolId
```

#### Chunk

```text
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

### 9.4 Incremental indexing

For each filesystem event:

```text
Normalize Path
  → Confirm workspace containment
  → Debounce/coalesce events
  → Evaluate ignore rules
  → Calculate content hash
  → Skip if unchanged
  → Remove stale index records
  → Parse and index current content
  → Update dependent metadata
  → Publish index status event
```

### 9.5 Filesystem watcher behavior

- Debounce rapid changes, default approximately **300 ms**.
- Coalesce repeated changes to the same path.
- Treat editor temporary-file patterns carefully.
- Detect delete/recreate save patterns.
- Pause or mark internal writes during change-set application.
- Perform a targeted reconciliation scan after a batch mutation.
- Fall back to a manual refresh if OS watcher limits are reached.

### 9.6 Index versioning

Persist:

- Schema version.
- Parser version per language.
- Application version.
- Ignore-policy version.

Trigger a rebuild when incompatible versions change. Do not silently read an incompatible index.

---

## 10. Change Management and Safety

### 10.1 Fundamental rule

No agent response may directly write to project files. All mutations pass through:

```text
Proposal
  → ChangeSet
  → Validation
  → Diff Review
  → User Decision
  → Conflict Check
  → Transactional Apply
  → Re-index
  → History
```

### 10.2 Change-set model

```text
ChangeSet
- id
- workspaceId
- conversationId
- agentJobId
- title
- description
- status
- createdAt
- reviewedAt
- appliedAt
- files[]
```

```text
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
- originalContentReference
- proposedContentReference
- patch
- validationErrors[]
```

### 10.3 Status model

```text
DRAFT
  → READY_FOR_REVIEW
  → IN_REVIEW
  → PARTIALLY_APPROVED
  → APPROVED
  → APPLYING
  → APPLIED

READY_FOR_REVIEW / IN_REVIEW → REJECTED
APPLYING → APPLY_FAILED
APPLIED → REVERTED
```

### 10.4 Conflict detection

Immediately before writing an existing file:

```text
SHA-256(current bytes) == originalHash
```

If the hashes differ:

- Do not overwrite.
- Mark the file `CONFLICTED`.
- Show current, original, and proposed states where possible.
- Offer regenerate, discard, or manual-resolution workflows.

### 10.5 Transactional application

For a multi-file change set:

1. Validate every approved path.
2. Validate all original hashes.
3. Create a local rollback snapshot in app data.
4. Write proposed data to temporary files.
5. Flush and close temporary files.
6. Atomically replace/create targets where supported.
7. Handle deletions only after all preconditions pass.
8. If a write fails, restore already modified files from snapshots.
9. Resume/reconcile the watcher.
10. Re-index changed paths.
11. Record final result.

Do not rely on an in-memory rollback copy alone.

### 10.6 Revert

A revert must validate the current post-apply hash before restoring original content. If a user modified the file after application, do not overwrite it automatically.

Revert outcomes:

- Fully reverted.
- Partially reverted.
- Conflict detected.
- Already absent or changed.

### 10.7 Deletion safeguards

- Deleted files remain recoverable in the local rollback snapshot.
- Display deletion prominently.
- Require explicit approval.
- Never recursively delete a directory from an agent proposal in V1.

---

## 11. IPC and Preload Contract

### 11.1 Security configuration

Production BrowserWindow defaults:

```text
contextIsolation: true
nodeIntegration: false
sandbox: true
webSecurity: true
```

Disable or restrict development tools in production according to support policy.

### 11.2 Preload surface

Expose domain APIs only, such as:

```text
window.desktop.project.open()
window.desktop.project.getState()
window.desktop.files.listDirectory()
window.desktop.files.readText()
window.desktop.search.query()
window.desktop.agents.start()
window.desktop.agents.cancel()
window.desktop.changes.review()
window.desktop.changes.apply()
window.desktop.history.list()
window.desktop.settings.get()
window.desktop.integrations.validate()
```

Never expose:

- Raw `ipcRenderer`.
- `fs`.
- `child_process`.
- Generic `exec(command)`.
- SQLite database handles.
- OS credential APIs.

### 11.3 IPC domains

```text
project:open
project:close
project:get-state

files:list-directory
files:read-text
files:reveal

index:start
index:cancel
index:get-status
index:rebuild

search:query
search:cancel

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

### 11.4 Contract rules

- Define request/response/event types in a shared package.
- Validate incoming requests at runtime, not only through TypeScript.
- Include contract versioning.
- Return structured error codes instead of serialized stack traces.
- Use event subscriptions with explicit unsubscribe functions.
- Ensure a closed window cannot retain active IPC listeners.

---

## 12. Recommended Codebase Structure

```text
desktop-app/
├── apps/
│   └── desktop/
│       ├── src/
│       │   ├── main/
│       │   │   ├── bootstrap/
│       │   │   ├── windows/
│       │   │   ├── ipc/
│       │   │   ├── services/
│       │   │   │   ├── workspace/
│       │   │   │   ├── filesystem/
│       │   │   │   ├── git/
│       │   │   │   ├── agents/
│       │   │   │   ├── indexing/
│       │   │   │   ├── changes/
│       │   │   │   ├── integrations/
│       │   │   │   ├── credentials/
│       │   │   │   ├── settings/
│       │   │   │   ├── history/
│       │   │   │   ├── diagnostics/
│       │   │   │   └── updates/
│       │   │   └── workers/
│       │   ├── preload/
│       │   └── renderer/
│       │       ├── app/
│       │       ├── features/
│       │       │   ├── project/
│       │       │   ├── explorer/
│       │       │   ├── editor/
│       │       │   ├── search/
│       │       │   ├── chat/
│       │       │   ├── changes/
│       │       │   ├── history/
│       │       │   ├── integrations/
│       │       │   ├── profile/
│       │       │   └── settings/
│       │       ├── components/
│       │       ├── hooks/
│       │       ├── theme/
│       │       └── utils/
│       └── resources/
├── packages/
│   ├── contracts/
│   ├── agent-core/
│   ├── repository-index/
│   ├── parser-adapters/
│   ├── git-adapter/
│   ├── integration-contracts/
│   ├── shared/
│   └── ui/
├── docs/
│   ├── architecture/
│   ├── adr/
│   ├── security/
│   ├── product/
│   └── operations/
└── tooling/
```

Keep main, preload, and renderer build targets completely separate.

---

## 13. React Application Architecture

### 13.1 Feature organization

Use feature-oriented modules. Each feature may contain:

```text
feature/
├── components/
├── hooks/
├── services/
├── state/
├── types/
├── routes/
└── tests/
```

### 13.2 State ownership

#### TanStack Query

Use for asynchronous queries through the preload API:

- Workspace metadata.
- History pages.
- Integration status.
- Search results where caching is useful.
- Change-set details.

#### Redux Toolkit

Use for cross-feature UI/session state:

- Active project.
- Active file and tabs.
- Current conversation.
- Side-panel state.
- Selected change set.
- Running agent summary.

#### React local state

Use for:

- Dialog visibility.
- Form input.
- Local selection.
- Menu/popover state.

#### SQLite/settings service

Use for durable state:

- Recent workspaces.
- Workspace index metadata.
- Local history.
- User settings.
- Integration metadata excluding credentials.

Do not persist large source content or credentials in Redux/browser storage.

### 13.3 Routing

Suggested routes:

```text
/welcome
/project/:workspaceId
/project/:workspaceId/search
/project/:workspaceId/chat/:conversationId?
/project/:workspaceId/changes/:changeSetId?
/project/:workspaceId/history
/integrations
/profile
/settings/:section?
```

### 13.4 UI components

Recommended major components:

- `ApplicationShell`
- `PrimaryNavigation`
- `ProjectSwitcher`
- `FileExplorer`
- `EditorTabs`
- `SourceViewer`
- `DiffViewer`
- `SearchPanel`
- `ChatPanel`
- `ContextAttachmentList`
- `AgentProgressPanel`
- `ChangeSetList`
- `ChangeReviewPanel`
- `HistoryTimeline`
- `IntegrationCard`
- `StatusBar`
- `ProblemDetailsDialog`

---

## 14. Local Persistence

### 14.1 SQLite tables

Suggested logical schema:

```text
workspaces
workspace_settings
files
symbols
dependencies
chunks
conversations
messages
agent_jobs
agent_tool_events
change_sets
change_files
change_snapshots
history_events
integrations
application_settings
schema_metadata
```

### 14.2 Storage separation

- **SQLite:** Structured metadata and searchable indexes.
- **Application data directory:** Large snapshots, diagnostic bundles, and caches.
- **OS protected credential storage:** Secrets and tokens.
- **Repository:** User-controlled source files only.

### 14.3 Data retention

Configurable retention should include:

- Recent project list.
- Conversation history.
- Change snapshots.
- Diagnostic logs.
- Agent tool events.

Provide:

- Clear history.
- Clear project index.
- Remove workspace metadata.
- Reset all local application data.

None of these actions should delete the user's repository.

### 14.4 Migration

- Use numbered schema migrations.
- Back up the database before destructive migration.
- Fail safely with a repair/reset option.
- Never downgrade silently to an older schema.

---

## 15. Integration Architecture

### 15.1 Adapter contract

```text
IntegrationAdapter
- id
- displayName
- capabilities
- configure(config)
- validate()
- connect()
- getStatus()
- disconnect()
- dispose()
```

### 15.2 Git integration

- Discover Git executable.
- Validate minimum supported version.
- Execute through argument arrays, not shell-interpolated commands.
- Set working directory explicitly to validated workspace root.
- Apply timeouts.
- Capture bounded stdout/stderr.
- Normalize errors.

### 15.3 IDE integration

Support a configurable preferred editor:

- Visual Studio Code.
- IntelliJ IDEA where discoverable.
- System default.

The open-file operation should include path and line number when supported.

### 15.4 Credential handling

- Save only necessary credentials.
- Identify credentials by integration/account ID.
- Keep secret values out of renderer state.
- Show masked metadata such as account label and last validation time.
- Support explicit disconnect and credential deletion.

### 15.5 Network and enterprise support

The integration/network service should support:

- System proxy detection.
- Explicit HTTP and HTTPS proxy settings.
- `NO_PROXY` equivalent.
- Custom CA certificate bundles.
- Configurable request timeout.
- Connectivity diagnostics.

Never disable TLS verification as a normal workaround.

---

## 16. Security Architecture

### 16.1 Threat model priorities

#### Malicious renderer content

Mitigation:

- Context isolation.
- No Node integration.
- Strict Content Security Policy.
- Narrow preload API.
- Runtime validation.

#### Path traversal

Mitigation:

1. Resolve the requested path.
2. Resolve the workspace root.
3. Verify the target is the root or is contained beneath it.
4. Reject `..` escapes and alternate-path representations.

A simple string prefix check is insufficient without canonicalization and separator-aware containment.

#### Symlink escape

Resolve real paths and reject targets outside the allowed workspace unless an explicit policy permits them.

#### Command injection

- Do not expose a generic shell tool. V1 spawns only the Git executable (read-only commands).
- Spawn known executables with argument arrays.
- Validate Git commands against an allowlist.

#### Malicious repository instructions

Repository content is data, not trusted instruction. Agent prompts must clearly separate system instructions, user requests, and repository content.

#### Secret disclosure

- Exclude sensitive files by default.
- Detect likely secrets before building outgoing context.
- Redact credentials from logs and diagnostics.
- Show context manifests.

#### Unsafe update

- Sign installers and update artifacts.
- Verify update signatures.
- Use controlled stable/beta/internal channels.
- Prevent arbitrary update URLs in production.

### 16.2 Content Security Policy

Use a restrictive CSP and remove unsafe inline/eval behavior where possible. Monaco/Vite configuration must be tested with the chosen CSP rather than weakening policy broadly.

### 16.3 Navigation and window controls

- Block unexpected navigation.
- Open approved external URLs using the system browser after validation.
- Deny arbitrary new windows.
- Validate custom protocol/deep-link inputs.

### 16.4 Security events

Record sanitized events for:

- Blocked path access.
- Rejected external navigation.
- Denied command.
- Credential validation failure.
- Update verification failure.
- Repeated agent tool denial.

---

## 17. Error Handling

### 17.1 Error taxonomy

```text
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

### 17.2 Error response structure

```text
AppError
- code
- userMessage
- technicalMessage
- operationId
- retryable
- details
```

Only sanitized, useful information reaches the renderer. Stack traces remain in protected diagnostics.

### 17.3 Recovery behavior

- A parser failure should fail one file, not the project index.
- A failed integration should not block local project use.
- A missing recent workspace should be removable from history.
- A failed re-index should preserve the last compatible index when safe.
- An agent failure must not leave partial file writes.

---

## 18. Performance and Scalability

### 18.1 V1 performance targets

Practical targets for a normal enterprise repository:

- App shell visible within approximately **3 seconds** on a supported workstation.
- First-level file tree visible within approximately **2 seconds** after folder selection.
- UI interactions remain responsive during indexing.
- File open under **300 ms** for typical text files already on local disk.
- Path search under **200 ms** for indexed workspaces.
- Search starts returning results progressively when full completion takes longer.
- Cancellation acknowledgment within approximately **1 second**.

Targets must be validated with representative small, medium, and large repositories.

### 18.2 Resource controls

- Limit indexing concurrency.
- Avoid reading all file contents into memory simultaneously.
- Stream scans and batch database writes.
- Set bounded queues.
- Apply backpressure from workers.
- Cap logs and command output.
- Suspend expensive indexing when the system is under pressure if feasible.

### 18.3 Reference repository sizes for testing

- Small: fewer than 1,000 eligible files.
- Medium: 1,000-10,000 eligible files.
- Large: 10,000-50,000 eligible files.

Repositories beyond validated limits should show warnings and permit narrower indexing scope.

---

## 19. Offline and Degraded Modes

### 19.1 Fully local capabilities

The following should remain available without network access:

- Project import.
- File explorer.
- File/source viewer.
- Git status if Git is available locally.
- Scanning/indexing.
- File, text, and symbol search.
- Local history.
- Pending change review.
- Applying previously generated local proposals.

### 19.2 Degraded integrations

If an integration is unavailable:

- Show the last known status with a stale indicator.
- Provide retry and diagnostics.
- Do not block unrelated local workflows.

---

## 20. Logging, Diagnostics, and Telemetry

### 20.1 Log categories

- `main.log`
- `renderer.log`
- `agent.log`
- `index.log`
- `integration.log`
- `update.log`

### 20.2 Structured fields

- Timestamp.
- Level.
- Component.
- Operation/correlation ID.
- Workspace ID, preferably opaque.
- Job ID.
- Duration.
- Error code.

### 20.3 Redaction

Never log:

- Access tokens.
- Refresh tokens.
- Authorization headers.
- Cookies.
- Private keys.
- `.env` content.
- Full source file content by default.
- Full prompts when they may contain source or secrets.

### 20.4 Diagnostics export

Generate a user-controlled diagnostic bundle containing:

- Sanitized logs.
- Application version.
- OS and architecture.
- Enabled feature flags.
- Index statistics without source content.
- Integration status without secrets.
- Recent error codes.

Show exactly what will be exported before creation.

### 20.5 Telemetry

If enabled, collect product-level metrics only:

- Startup duration.
- Index duration and eligible-file count.
- Search duration.
- Agent job success/failure/cancellation.
- Change-set acceptance/rejection counts.
- Crash and update status.

Source code, file names, prompts, and secrets must not be telemetry payloads by default.

---

## 21. Packaging, Distribution, and Updates

### 21.1 Build outputs

- Windows installer for the primary enterprise target.
- macOS signed/notarized package if supported.
- Linux package only after distribution requirements are defined.

### 21.2 Signing

Production releases must use platform-appropriate signing:

- Authenticode code signing for Windows.
- Apple Developer ID signing and notarization for macOS.

### 21.3 Update channels

- Internal.
- Beta.
- Stable.

Each release contains:

- Semantic version.
- Signed artifact.
- Release notes.
- Minimum supported data/schema version.
- Rollback/support guidance.

### 21.4 Release safeguards

- Verify package signature.
- Verify update metadata.
- Prevent downgrade when schemas are incompatible.
- Allow postponing non-critical updates.
- Define a separate flow for mandatory security updates.

---

## 22. Testing Strategy

### 22.1 Unit tests

Cover:

- Path containment.
- Ignore rules.
- Hashing.
- Scanner eligibility.
- Index updates.
- Context ranking.
- Change-set state transitions.
- Conflict detection.
- Permission decisions.
- Error normalization.

### 22.2 Renderer component tests

Use React Testing Library for:

- File tree actions.
- Search states.
- Agent progress.
- Change review.
- Settings validation.
- Error and empty states.

### 22.3 Main-process integration tests

Test:

- IPC request validation.
- Workspace boundary enforcement.
- SQLite migrations.
- Worker lifecycle.
- Git adapter timeouts and errors.
- Secure credential abstraction using test doubles.
- Transactional change application.

### 22.4 End-to-end tests

Use Playwright with Electron support for golden flows:

1. Launch app.
2. Open sample project.
3. Wait for file tree.
4. Observe indexing status.
5. Search and open a file.
6. Start an agent task.
7. Cancel an agent task.
8. Load a generated change set.
9. Review and accept selected files.
10. Apply changes.
11. Verify disk content.
12. View history.
13. Revert and verify restoration.

### 22.5 Security tests

- `../` path traversal attempts.
- Symlink escaping workspace.
- Malformed IPC payloads.
- Command argument injection.
- Unapproved external navigation.
- Malicious repository text attempting instruction override.
- Secret redaction verification.
- Update-signature failure.

### 22.6 Performance tests

Run against reference repositories and measure:

- Startup time.
- Initial file tree time.
- Full initial index time.
- Incremental index time.
- Peak memory.
- Search latency.
- UI responsiveness.
- Database growth.

---

## 23. V1 Delivery Plan

### Phase 1: Secure desktop foundation

- Electron main/preload/renderer separation.
- Typed IPC contracts.
- Application shell and routing.
- Settings and logging.
- Secure BrowserWindow configuration.

### Phase 2: Workspace and explorer

- Folder import.
- Recent workspaces.
- Lazy file tree.
- Monaco source viewer.
- Git detection/status.

### Phase 3: Local indexing

- Scanner and ignore rules.
- SQLite schema.
- Language detection and parsers.
- Symbol/text/path indexes.
- Progress, cancellation, and watcher.

### Phase 4: Search and context

- File/text/symbol search.
- Dependency metadata.
- Context ranking and manifest.
- Open references at file/line.

### Phase 5: Agent experience

- Conversation UI.
- Agent job runtime.
- Tool registry.
- Progress and cancellation.
- Repository references.

### Phase 6: Change review and history

- Change-set model.
- Monaco diff review.
- Accept/reject.
- Safe apply.
- Conflict handling.
- Revert and history.

### Phase 7: Integrations and enterprise readiness

- Git/IDE adapters.
- Credential storage.
- Proxy and certificates.
- Diagnostics.
- Signing, packaging, and updates.

### Phase 8: V1 hardening

- E2E coverage.
- Security tests.
- Large-repository tests.
- Crash recovery.
- Accessibility and keyboard-navigation review.
- Release readiness.

---

## 24. V1 Acceptance Criteria

### Project

- A user can open a valid local project.
- Invalid or unavailable folders produce actionable errors.
- The file tree appears before full indexing completes.

### Indexing

- Indexing is background, incremental, cancellable, and observable.
- Ignored and sensitive paths are respected.
- One parser failure does not fail the entire index.

### Search and viewer

- Users can search by path, text, and symbol.
- Results navigate to the correct file and line.
- Text files open in Monaco; large/binary files degrade safely.

### Agents

- Agent operations use registered tools.
- Jobs expose status and cancellation.
- Repository references are navigable.
- Agents cannot directly mutate files.

### Changes

- Proposed modifications create change sets.
- Users can review and decide file by file.
- Stale files are detected before write.
- Partial failure does not leave an unknown working-tree state.
- Applied changes are re-indexed and recorded.

### History and recovery

- Agent runs and applied changes appear in history.
- Eligible changes can be reverted.
- Revert detects post-apply user modifications.

### Security

- Renderer has no Node integration.
- All privileged operations use typed, validated IPC.
- Path and symlink escape tests pass.
- Credentials are OS-protected.
- Production artifacts are signed.

---

## 25. Key Architecture Decisions

| Area              | V1 decision                                    |
| ----------------- | ---------------------------------------------- |
| Desktop runtime   | Electron                                       |
| Renderer          | React + TypeScript                             |
| Build tooling     | Vite                                           |
| UI library        | MUI                                            |
| Code viewer       | Monaco Editor                                  |
| Process boundary  | Main, preload, renderer, workers               |
| Filesystem access | Main process services only                     |
| Heavy processing  | Worker threads or child processes              |
| Local database    | SQLite                                         |
| Repository index  | Structural, symbol, path, and text index first |
| Semantic index    | Deferred/optional                              |
| Git               | Controlled local Git adapter                   |
| Agent permissions | Registered tools plus policy evaluation        |
| Code mutations    | ChangeSet review and transactional application |
| Secrets           | OS-protected credential storage                |
| UI async state    | TanStack Query                                 |
| Shared UI state   | Redux Toolkit                                  |
| Validation        | Runtime schemas at IPC boundaries              |
| E2E testing       | Playwright for Electron                        |
| Updates           | Signed artifacts and controlled channels       |

---

## 26. Required Architecture Decision Records

Create ADRs for:

1. Electron instead of a browser-only application.
2. Main/preload/renderer trust boundaries.
3. Typed IPC and runtime validation.
4. SQLite as the local metadata store.
5. Worker-based indexing.
6. Local-first repository index.
7. Structural/text index before semantic embeddings.
8. Agent tool registry and permission model.
9. ChangeSet approval before file mutation.
10. Transactional apply and revert snapshots.
11. OS secure storage for credentials.
12. Signed desktop update mechanism.
13. Git adapter restrictions.
14. `.agentignore` and sensitive-file policy.

---

## 27. Major Risks and Mitigations

| Risk                                   | Impact                | Mitigation                                                   |
| -------------------------------------- | --------------------- | ------------------------------------------------------------ |
| Large repositories freeze app          | Poor usability        | Worker processing, streaming scan, bounded concurrency       |
| Agents overwrite user work             | Data loss             | Original hashes, review gate, snapshots, transactional apply |
| Malicious repository manipulates agent | Unsafe actions        | Treat repository as untrusted data, permission gates         |
| Renderer compromise reaches OS         | Severe security issue | No Node integration, isolation, sandbox, narrow IPC          |
| Symlink/path escape                    | Secret exposure       | Canonical path and real-path validation                      |
| Index becomes stale                    | Incorrect answers     | Watcher plus reconciliation and visible status               |
| Parser fails on unsupported syntax     | Incomplete context    | Per-file isolation and text fallback                         |
| Credentials leak to logs               | Security incident     | Secure storage and centralized redaction                     |
| Enterprise proxy blocks integrations   | Feature failure       | System/manual proxy and custom CA support                    |
| Multi-file write partially fails       | Corrupted state       | Prevalidation, snapshots, temporary files, rollback          |
| Local database migration fails         | App unusable          | Transactional migrations, backup, repair/reset path          |
| Update artifact is compromised         | Supply-chain attack   | Signing, verification, controlled update source              |

---

## 28. Recommended V1 Golden Path

```text
Launch Application
  → Open Local Repository
  → Show File Tree Immediately
  → Scan and Index in Background
  → User Searches or Opens a File
  → User Selects a Request (Custom / JIRA / ADO)
  → Context Agent Selects Relevant Files and Symbols
  → Server Agent Returns a Test-Generation ChangeSet
  → User Reviews Diffs
  → User Accepts Some Files and Rejects Others
  → Application Revalidates Original Hashes
  → Approved Changes Are Applied Transactionally
  → Changed Files Are Re-indexed
  → History Records the Operation
  → User Can Inspect or Safely Revert the Change
```

This workflow must be complete, secure, testable, and polished before adding autonomous execution or additional agent complexity.

---

## 29. Definition of Done for V1

V1 is complete when:

- Supported installers are signed and reproducible.
- Core project, indexing, search, agent, change, history, settings, and integration flows work end to end.
- No agent can bypass the change-review boundary.
- Security tests for IPC, navigation, path traversal, symlinks, commands, and secrets pass.
- Representative large repositories remain usable during indexing.
- Failed and cancelled jobs recover cleanly.
- Change application and revert are validated against external edits.
- Logs and diagnostics contain no secrets or raw source by default.
- Automated unit, integration, renderer, and Playwright E2E suites cover the golden path.
- Internal/beta/stable update channels and rollback procedures are documented.

---

## 30. Final Recommendation

Build V1 around five enforceable boundaries:

1. **Renderer boundary:** React renders state but receives no unrestricted OS capability.
2. **Workspace boundary:** Every file operation is constrained to the active canonical project root.
3. **Agent boundary:** Agents use registered tools governed by explicit permissions.
4. **Mutation boundary:** Every proposed file modification becomes a reviewed ChangeSet.
5. **Recovery boundary:** Every applied change has conflict checks, history, and rollback data.

The desktop architecture should optimize the complete lifecycle rather than isolated AI chat:

> **Project → Index → Context → Agent → ChangeSet → Review → Apply → Re-index → History → Revert**

That lifecycle provides a production-ready foundation for future language support, agent capabilities, IDE integrations, Git workflows, and enterprise distribution without compromising local source safety.
