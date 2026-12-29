# AI Test Gen Desktop Application V1 - Development Plan

> **About this document:** The delivery plan for V1: planning assumptions, a phase-by-phase breakdown (Phases 0–19) with objectives, libraries, deliverables, buffers, dependencies and outcomes, the dependency flow, usable milestones, and the overall estimate (159 working days, about 7.5 months for one developer). It is the authoritative source for phases and durations. Product intent and design are in the Management and Architecture overviews, and engineering standards in the Development Blueprint.
>
> **About the software:** AI Test Gen is an authenticated Electron desktop application for test engineers. It indexes a local project to produce source code context, combines it with request context from a custom prompt, JIRA or Azure DevOps, and submits both to a server AI agent that proposes Playwright (JS/TS), Selenium (Java), or REST Assured test changes. Users review and approve each file before changes are applied safely, recorded in history, and revertible. The plan is integration-first: each phase adds a working vertical capability (foundation, authentication, repository intelligence, context engine, custom request flow, AI slice, ChangeSet and apply, then JIRA/ADO, settings, hardening and release).

## Planning assumptions

- **1 developer**
- **1 development day = approximately 8 productive hours**
- Timeline includes implementation, unit/integration testing, code cleanup, documentation, and **module-level buffer**
- A final dedicated improvement/hardening phase is included
- JIRA/ADO/AI backend endpoints and enterprise authentication environments are assumed to become available when their integration phases start
- Windows is the primary V1 production target
- Estimate is for the **desktop application**, not development of the remote AI backend itself

The sequencing is deliberately integration-first. Each phase leaves behind a **working vertical capability**, so later phases extend an existing flow instead of forcing major rework.

---

# 1. Short View

| Phase     | Focus                                            |                 Days |
| --------- | ------------------------------------------------ | -------------------: |
| 0         | Architecture finalization & engineering setup    |                    5 |
| 1         | Electron foundation, security & IPC              |                    7 |
| 2         | Authentication & secure session                  |                    6 |
| 3         | Workspace, project import & file explorer        |                    8 |
| 4         | Database & local persistence foundation          |                    5 |
| 5         | Project discovery, scanning & ignore engine      |                    8 |
| 6         | Parsing, Tree-sitter (TS/JS + Java) & indexing   |                   15 |
| 7         | Incremental indexing, watcher & workers          |                    8 |
| 8         | Search & repository intelligence                 |                    7 |
| 9         | Context Engine (test-aware)                      |                   11 |
| 10        | Request architecture & custom request flow       |                    5 |
| 11        | AI Agent integration & test-generation workspace |                   10 |
| 12        | ChangeSet & review workflow                      |                    8 |
| 13        | Safe apply, rollback & revert                    |                    9 |
| 14        | History, audit & Git integration                 |                    6 |
| 15        | JIRA & Azure DevOps integration                  |                    9 |
| 16        | Settings, proxy, certificates & diagnostics      |                    7 |
| 17        | Testing, security & performance hardening        |                   11 |
| 18        | UX, code & architecture improvement              |                    7 |
| 19        | Packaging, signing, updates & release            |                    7 |
| **Total** |                                                  | **159 working days** |

**Approximately 32 working weeks / 7.5 months for one developer**

---

# 2. Detailed Development Plan

## Phase 0: Architecture Finalization & Engineering Foundation

**Timeline: 5 days**

### Objective

Create the development foundation once so subsequent phases don't repeatedly change build configuration, package boundaries, linting, testing or project conventions.

### Work

#### Repository

Establish a single npm package with enforced layer boundaries:

```text
desktop/
├── src/         # renderer
├── electron/    # main and preload
├── shared/      # contracts, errors, logger
├── docs/
└── .github/
```

A `packages/*` monorepo split is deferred until a domain needs independent tests or a second runtime appears.

Configure:

- npm
- layer boundaries (ESLint)
- root scripts
- shared TypeScript configuration
- environment configuration

#### Desktop stack

Bootstrap:

- Electron
- electron-builder
- Vite
- React
- TypeScript
- MUI
- React Router

Create separate builds for:

```text
main
preload
renderer
workers
```

#### Development standards

Configure:

- ESLint
- typescript-eslint
- Prettier
- Husky
- lint-staged
- pre-commit and pre-push hooks (no enforced commit message format)

Enable strict TypeScript:

```text
strict
noImplicitOverride
noUncheckedIndexedAccess
exactOptionalPropertyTypes
noFallthroughCasesInSwitch
useUnknownInCatchVariables
noImplicitReturns
```

#### Testing foundation

Configure:

- Vitest
- React Testing Library
- Playwright baseline

#### Architecture

Create initial ADRs for:

- Electron
- IPC
- monorepo
- SQLite
- Tree-sitter
- workers
- authentication
- ChangeSet architecture

### Buffer

**~1 day is included** for Electron/Vite/native-module configuration.

### Dependencies

None.

### Main challenge

Getting `better-sqlite3`, Electron native modules, Vite and packaging configuration aligned early.

### Outcome

A clean checkout can execute:

```text
npm install
npm run lint
npm run typecheck
npm test
npm run build
npm run package
```

Do not start feature development before this works.

---

## Phase 1: Electron Foundation, Security & IPC

**Timeline: 7 days**

### Objective

Establish the security boundary every feature will use.

### Implement

```text
main/
preload/
renderer/
workers/
```

Configure the production BrowserWindow:

```text
contextIsolation: true
nodeIntegration: false
sandbox: true
webSecurity: true
```

Implement:

- Content Security Policy
- external navigation policy
- `window.open` restrictions
- lifecycle handling
- single-instance behavior
- secure preload
- `contextBridge`
- IPC sender validation

Create the typed desktop API:

```text
window.desktop.*
```

Create `packages/contracts`.

Introduce Zod request/response validation.

Initial channels:

```text
auth:*
workspace:*
files:*
index:*
search:*
requests:*
agent:*
changes:*
history:*
integrations:*
settings:*
diagnostics:*
updates:*
```

Also implement:

```text
AppError
OperationContext
operationId
IPC error serialization
```

### Important architecture outcome

From this point onward, **all features travel through the same path**:

```text
React
 ↓
Desktop API
 ↓
Preload
 ↓
IPC
 ↓
Controller
 ↓
Application Service
```

This avoids a huge integration refactor later.

### Testing

Test that renderer cannot directly access:

- Node
- fs
- child_process
- raw ipcRenderer
- SQLite

### Buffer

**~1.5 days**

Electron security issues and preload typing usually need some iteration.

### Dependencies

Phase 0.

### Outcome

You have the secure application shell that every subsequent module plugs into.

---

## Phase 2: Authentication & Secure Session

**Timeline: 6 days**

### Objective

Add authentication before business functionality proliferates.

### Implement

Architecture:

```text
AuthenticationService
├── OidcClient
├── SessionManager
├── CredentialStore
└── AuthenticationGuard
```

Implement:

- OAuth 2.0 / OIDC
- Authorization Code + PKCE
- system-browser authentication
- deep-link/callback handling
- access token lifecycle
- refresh workflow
- expiration
- logout

Credential abstraction:

```text
CredentialStore
```

Tokens must not enter:

```text
localStorage
SQLite
Redux persistence
renderer storage
logs
```

Add authentication guards around IPC.

### UI

Implement:

```text
Login
Authentication callback/progress
Session expired
Authentication failure
Logout
```

### Testing

Test:

```text
Fresh install → login

Restart
→ restore secure session

Expired token
→ refresh

Refresh failure
→ authentication required

Logout
→ credentials removed
```

### Buffer

**~1 day**

Enterprise identity redirect behavior is usually where integration time appears.

### Dependencies

Phase 1.

### Outcome

Every subsequent business API starts life already protected.

---

## Phase 3: Workspace, Project Import & File Explorer

**Timeline: 8 days**

### Objective

Create the first complete user workflow.

```text
Login
→ Select Project
→ Explore project
→ Open File
```

### Implement

`WorkspaceService`

```text
openWorkspace()
closeWorkspace()
getWorkspace()
listRecentWorkspaces()
restoreWorkspace()
```

### Path Security

Create this independently:

```text
packages/workspace/path-security/
```

Handle:

- canonical paths
- real paths
- `..`
- symlinks
- junctions
- Windows drive normalization
- workspace containment

### File Explorer

Implement lazy loading.

Do **not** scan the repository before displaying the tree.

Flow:

```text
Select folder
 ↓
Validate root
 ↓
Return first-level entries
 ↓
Display explorer
 ↓
Expand folder on demand
```

### Monaco

Add:

- Monaco wrapper
- models
- language detection
- read-only source viewer
- editor tabs
- model disposal

Handle:

- text
- binary
- large files
- unsupported encoding
- missing/deleted file

### Git

At this point only detect:

```text
Is Git installed?
Is project a Git repository?
Repository root?
Current branch?
```

### Buffer

**~1.5 days**

Path handling, Monaco model lifecycle and platform differences receive the buffer.

### Dependencies

Phases 1–2.

### Outcome

A developer can authenticate, import a real project, navigate it and inspect code.

That is your first meaningful desktop milestone.

---

## Phase 4: Database & Local Persistence Foundation

**Timeline: 5 days**

Doing this **before indexing** is deliberate.

Indexing, conversations, jobs, ChangeSets and history all need reliable persistence.

### Implement

Use:

```text
SQLite
better-sqlite3
```

Configure:

```text
WAL
foreign_keys = ON
busy_timeout = 5000
```

Create:

```text
DatabaseManager
MigrationRunner
TransactionManager
```

Initial repositories:

```text
WorkspaceRepository
SettingsRepository
```

Prepare interfaces for:

```text
FileIndexRepository
SymbolRepository
DependencyRepository
ConversationRepository
AgentJobRepository
ChangeSetRepository
HistoryRepository
```

### Migration architecture

```text
001_initial.sql
002_...
003_...
```

Persist:

```text
schemaVersion
applicationVersion
indexVersion
```

### Testing

Use actual temporary SQLite databases.

Test:

- first creation
- migration
- transaction rollback
- corrupt/incompatible database handling
- restart persistence

### Buffer

**1 day**

Native SQLite packaging and migration behavior receive explicit time.

### Dependencies

Phase 0/1 and workspace model from Phase 3.

### Outcome

All subsequent persistent modules share the same repository/transaction architecture.

---

## Phase 5: Project Discovery, Scanner & Ignore Engine

**Timeline: 8 days**

### Objective

Teach the application what repository it is looking at, including which test framework it uses.

### Libraries

Use:

```text
fs/promises
path
fast-glob
ignore
```

### Scanner

Create:

```text
RepositoryScanner
FileEligibilityService
FileClassifier
IgnorePolicy
ProjectDiscoveryService
```

Support:

```text
.gitignore
.agentignore
application exclusions
security exclusions
```

### Detect

Languages:

```text
TypeScript
JavaScript
Java
JSON
```

Framework/build indicators:

```text
React
Vite
Playwright
Selenium
REST Assured
TestNG / JUnit
Maven
Gradle
Node
```

Test-framework detection (Playwright JS/TS, Selenium Java, REST Assured Java) uses config files and build dependencies (`playwright.config.*`, `pom.xml`, `build.gradle*`). It also locates existing test directories, page objects, and fixtures. Python is not indexed in V1.

### Safety

Automatically exclude:

```text
.git
node_modules
dist
build
coverage
target
.next
.cache
```

and sensitive files such as:

```text
.env
*.pem
*.key
credentials*
```

### Size policies

Implement the previously defined indexing limits:

```text
≤1 MB      → parse/index
1–5 MB     → limited/text indexing
>5 MB      → skip automatic indexing
binary     → skip
```

### Buffer

**1 day**

Ignore-rule interactions and large/malformed repositories are common edge cases.

### Dependencies

Workspace + persistence.

### Outcome

The application can safely discover:

> "This is a TypeScript React/Vite project using Playwright."

without executing repository code.

---

## Phase 6: Tree-Sitter Parsing & Repository Indexing

**Timeline: 15 days**

This is one of the biggest phases and shouldn't be compressed. It now covers both the TypeScript/JavaScript and Java parser adapters (3 extra days for Java).

### Libraries

```text
tree-sitter
tree-sitter-typescript
tree-sitter-javascript
tree-sitter-java
```

Additional grammars (for example Python) are post-V1 and use the same adapter model.

### Parser architecture

```text
ParserRegistry
├── TypeScriptParserAdapter
├── JavaScriptParserAdapter
├── JavaParserAdapter
├── JsonParserAdapter
└── TextFallbackAdapter
```

### Extract

Per file:

```text
language
symbols
symbol ranges
imports
dependencies
chunks
diagnostics
content hash
```

### Database

Implement:

```text
files
symbols
dependencies
chunks
index_jobs
index_errors
```

Create indexes for common query patterns.

### Chunking

Prefer structure-aware chunks:

```text
class
function
method
test
module
```

rather than blindly cutting source every N characters.

Fallback to bounded line ranges for unsupported languages.

### Lifecycle

```text
DISCOVERED
→ QUEUED
→ PARSING
→ INDEXED

PARSING → FAILED
INDEXED → STALE
```

### Failure behavior

A malformed source file must become:

```text
PARSER_FAILED
```

without failing the complete repository index.

### Buffer

Approximately **2.5 days**.

Parser grammar differences and dependency-resolution logic need meaningful room.

### Dependencies

Phases 4–5.

### Outcome

You now have persistent structural repository intelligence.

This is the technical foundation for the AI capability.

---

## Phase 7: Incremental Indexing, File Watcher & Workers

**Timeline: 8 days**

### Objective

Make indexing production-capable instead of proof-of-concept capable.

### Libraries

```text
worker_threads
chokidar
AbortController
AbortSignal
```

### Worker model

```text
WorkerPool
├── ScannerWorker
├── ParserWorker
├── IndexWriterWorker
└── ContextWorker
```

Protocol:

```text
WorkerRequest
WorkerProgress
WorkerResult
WorkerError
WorkerCancel
```

### Concurrency

Start around:

```text
min(max(logicalCpuCount - 1, 1), 4)
```

Benchmark and tune.

### Watcher

Implement:

```text
filesystem event
→ normalize
→ validate
→ ignore evaluation
→ debounce/coalesce
→ hash
→ incremental parse
→ update index
```

Start debounce around **300 ms** and tune from measurements.

Handle:

- add
- edit
- rename
- delete
- editor temporary files
- delete/recreate saving
- bursts of file changes

### Reconciliation

Add targeted reconciliation after your own ChangeSet applies.

### Cancellation

Support:

```text
Start indexing
Pause/cancel
Restart/rebuild
```

### Buffer

**~1.5 days**

Concurrency bugs and file watcher behavior need buffer.

### Dependencies

Phase 6.

### Outcome

A repository is indexed once and then kept synchronized without full rescans.

---

## Phase 8: Search & Repository Intelligence

**Timeline: 7 days**

### Objective

Turn indexed metadata into useful developer navigation and context retrieval.

### Implement

```text
PathSearch
TextSearch
SymbolSearch
DependencyQuery
SearchRanking
```

Use SQLite **FTS5** for textual search.

### Ranking

Start deterministically:

```text
Exact qualified symbol
>
Exact symbol
>
Symbol prefix
>
Path
>
Text
>
Dependency neighbor
```

### UI

Build:

- search box
- result categories
- symbol information
- snippets
- file navigation
- line navigation
- keyboard navigation

### Performance

Target indexed lookup approximately:

```text
<200 ms
```

for representative queries.

Use cancellation as users continue typing.

### Buffer

**1 day**

Ranking usually requires tuning against real repositories.

### Dependencies

Phases 6–7.

### Outcome

The application can answer locally:

> Where is this class/function/test implemented?

before AI is involved.

---

## Phase 9: Context Engine

**Timeline: 11 days**

Includes 2 extra days for test-aware context: detected test framework (Playwright JS/TS, Selenium Java, REST Assured), existing tests, page objects, fixtures, and test conventions are ranked and included so generated tests match the project.

This is the second major intelligence phase.

### Objective

Select the correct repository information for AI instead of sending arbitrary files.

### Implement

```text
ContextService
├── CandidateRetriever
├── ContextRanker
├── DependencyExpander
├── SecretFilter
├── TokenBudgetManager
└── ContextManifestBuilder
```

### Candidate discovery

Combine:

- active file
- active selection
- user-selected files
- request-mentioned files
- request-mentioned symbols
- path search
- symbol search
- FTS search
- dependencies
- related tests
- Git-change relevance
- recent conversation references

### Ranking

Build deterministic scoring first.

### Filtering

Reapply sensitive-file filtering.

### Budgeting

Prevent:

```text
send entire repository
```

Implement configurable context budget.

### Manifest

Record:

```text
file
range
content hash
reason
rank
exclusion reason
estimated tokens
```

### UI

Allow the developer to inspect:

> What source code will be shared with AI?

### Testing

Create representative scenarios:

```text
JIRA requirement
→ expected source module
→ related tests
→ relevant configuration
```

Measure context precision.

### Buffer

**~2 days**

Ranking quality is difficult to validate without iteration against real projects.

### Dependencies

Search and repository index.

### Outcome

Project intelligence is now ready for AI integration.

---

## Phase 10: Request Architecture & Custom Request Flow

**Timeline: 5 days**

### Objective

Complete the second half of the dual-context architecture without waiting for JIRA/ADO.

### Implement

```text
WorkRequest
RequestProvider
RequestService
```

Normalized contract:

```text
id
provider
externalId
title
description
acceptanceCriteria
metadata
sourceUrl
fetchedAt
```

Start with:

```text
CustomRequestProvider
```

### UI

Build:

- request selector
- custom request
- title
- description
- acceptance criteria
- validation

### Integration with context

Complete:

```text
Project
+
WorkRequest
↓
Context Engine
↓
Context Manifest
```

### Buffer

**~1 day**

### Dependencies

Phase 9.

### Outcome

The complete AI input pipeline can now be developed without JIRA or ADO dependencies.

This ordering saves considerable integration time.

---

## Phase 11: AI Agent Integration & Test-Generation Workspace

**Timeline: 10 days**

This is a request-driven workspace, not a Q&A chat (no explain/locate/summarize intents). Supported requests: generate tests, update tests, multi-file test changes, with a target framework (Playwright JS/TS, Selenium Java, REST Assured). The extra day covers target-framework selection and the request UI. All AI reasoning runs on the server.

### Objective

Only now connect the AI backend.

### Implement

```text
AgentClient
AgentService
AgentJobRepository
ConversationRepository
```

### Contract

Implement versioned:

```text
AgentRequest
AgentResponse
```

### Lifecycle

```text
QUEUED
→ PREPARING_CONTEXT
→ SUBMITTING
→ RUNNING
→ RECEIVING_RESULT
→ VALIDATING
→ COMPLETED
```

Plus:

```text
CANCELLED
FAILED
```

### Support

- timeout
- retries where appropriate
- cancellation
- streaming if the backend supports it
- structured error normalization
- response schema validation

### Conversation UI

Build:

- conversations
- messages
- request attachment
- context attachment
- progress
- cancel
- retry
- file references
- navigate to code
- context manifest view

### Critical rule

Do not scrape Markdown to derive file modifications.

The API returns structured proposals.

### Buffer

**~1.5 days**

Backend integration always benefits from explicit buffer.

### Dependencies

Phases 9–10.

### Outcome

Working:

```text
Repository
+
Requirement
↓
Context
↓
AI
↓
Repository-aware answer
```

---

## Phase 12: ChangeSet & Review

**Timeline: 8 days**

### Objective

Convert AI-generated modifications into controlled proposals.

### Implement

```text
ChangeSetService
ChangeFile
ChangeValidator
ChangeSetRepository
```

States:

```text
DRAFT
READY_FOR_REVIEW
IN_REVIEW
PARTIALLY_APPROVED
APPROVED
REJECTED
```

Capture:

```text
originalHash
proposedHash
path
operation
explanation
```

### Review UI

Using Monaco Diff Editor:

- current vs proposed
- new file
- deleted file
- modified file
- file switcher
- accept
- reject
- accept all
- reject all
- warning status

### No writes

This phase must end while still unable to mutate disk from an AI proposal.

That separation makes testing substantially easier.

### Buffer

**~1.5 days**

Diff/editor handling receives the majority.

### Dependencies

Phase 11.

### Outcome

AI-generated changes are fully reviewable and selectable.

---

## Phase 13: Safe Apply, Snapshot, Rollback & Revert

**Timeline: 9 days**

This is arguably the highest-risk phase.

### Apply engine

Implement:

```text
ChangeApplyService
SnapshotService
ConflictDetector
RollbackCoordinator
RevertService
```

### Apply pipeline

```text
Validate paths
↓
Validate hashes
↓
Snapshot ALL affected files
↓
Prepare temporary writes
↓
Apply
↓
Failure?
 ├─ Yes → rollback
 └─ No → continue
↓
Verify
↓
Re-index
↓
History
```

### Conflict detection

Use SHA-256.

If the file changed after proposal creation:

```text
CONFLICTED
```

Never overwrite automatically.

### Atomicity

Use temporary files and atomic replacement where supported.

### Revert

Revert must also check post-application hashes.

If the developer edited a generated file afterward, don't overwrite those edits automatically.

### Failure injection testing

Explicitly force failure:

```text
after first write
after second write
during delete
during rename
during snapshot
during index reconciliation
```

Verify recovery.

### Buffer

**~2 days**

Do not reduce this buffer.

### Dependencies

Phase 12.

### Outcome

The fundamental product path is now working:

```text
Requirement
→ AI
→ Proposal
→ Review
→ Safe Apply
→ Recover
```

---

## Phase 14: History, Audit & Git Integration

**Timeline: 6 days**

### Implement

Append-oriented:

```text
HistoryService
HistoryRepository
```

Capture:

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

Link:

```text
Request
→ Agent Job
→ Context Manifest
→ ChangeSet
→ Apply
→ Revert
```

### Git Adapter

Complete:

```text
status
branch
diff
diffFile
root
version
```

Use:

```text
spawn(executable, args)
```

Never shell interpolation.

### UI

Create history timeline/detail view.

### Buffer

**1 day**

### Dependencies

Most core flows now exist.

### Outcome

Every important operation is traceable.

---

## Phase 15: JIRA & Azure DevOps Integration

**Timeline: 9 days**

Doing this here is intentional.

The product has already been validated against `CustomRequestProvider`, so external provider issues cannot destabilize your AI architecture.

### JIRA

Implement:

```text
JiraRequestProvider
```

Support:

- configuration
- authentication
- validation
- issue search
- get issue
- description
- acceptance criteria extraction
- source URL

### Azure DevOps

Implement:

```text
AzureDevOpsRequestProvider
```

Same normalized contract.

### Security

Credentials stay in OS credential storage.

### UI

```text
Connect
Configure
Validate
Connected account
Disconnect
Error/expired state
```

### Resilience

Handle:

- 401/403
- timeout
- proxy
- unreachable host
- expired credentials
- malformed response
- rate limiting

### Buffer

**~2 days**

External enterprise integrations need meaningful buffer.

### Dependencies

Request Provider abstraction from Phase 10.

### Outcome

Switching:

```text
Custom
↓
JIRA
↓
ADO
```

does not change the context/AI/change pipeline.

---

## Phase 16: Settings, Proxy, Certificates & Diagnostics

**Timeline: 7 days**

### Settings

Build:

```text
General
Appearance
Editor
Project
Indexing
Agents
Integrations
Network
Privacy
Advanced
```

Distinguish:

```text
User Preference
versus
Security Policy
```

Users cannot disable security controls.

### Network

Implement:

- system proxy
- manual proxy
- HTTP/HTTPS proxy
- NO_PROXY
- custom CA
- connectivity test
- AI connectivity
- JIRA connectivity
- ADO connectivity

### Diagnostics

Implement sanitized:

```text
diagnostics.zip
```

containing:

```text
app-info
system-info
index-summary
integration-status
errors
logs
```

Process:

```text
Collect
→ Redact
→ Secret scan
→ Preview
→ Export
```

### Buffer

**~1.5 days**

Corporate proxy/custom CA behavior tends to require environment-specific debugging.

### Dependencies

Network integrations and logging.

### Outcome

The app becomes supportable within enterprise environments.

---

## Phase 17: Testing, Security & Performance Hardening

**Timeline: 11 days**

Includes 1 extra day for Java fixtures (`java-maven`, `java-selenium`, `java-restassured`) and Java parser/context tests.

Some testing happens within every phase. This phase is about **system-level validation**, not postponing tests until the end.

### Security

Test:

```text
path traversal
symlink escape
junction escape
malformed IPC
unauthorized IPC
oversized IPC
external navigation
deep-link injection
Git argument injection
secret leakage
log leakage
stale ChangeSet
snapshot corruption
```

### Performance

Benchmark:

```text
<1,000 files
1,000–10,000
10,000–50,000
```

Measure:

- startup
- explorer
- initial index
- incremental index
- search
- context calculation
- memory
- CPU
- database size
- file open
- apply

### Recovery

Test:

```text
kill during indexing
kill during AI operation
kill during ChangeSet review
kill during apply
invalid DB state
repository deleted externally
repository moved
Git unavailable
network offline
```

### E2E

Complete Playwright golden path.

### Accessibility

Run automated checks and keyboard validation.

### Buffer

**~2 days**

### Dependencies

Complete functional system.

### Outcome

You understand how the product behaves outside ideal development scenarios.

---

## Phase 18: Improvement & Architecture Refinement

**Timeline: 7 days**

I strongly recommend keeping this as its own phase.

If you don't schedule improvement explicitly, the release tends to ship with the architecture _technically functioning_ but with accumulated compromises.

### Performance improvements

Tune:

- parser concurrency
- database transactions
- scanner queue
- FTS indexes
- search ranking
- context ranking
- worker communication
- Monaco model management
- renderer re-renders
- virtualized lists

### Architecture cleanup

Review:

```text
package dependencies
service responsibilities
duplicate contracts
IPC surface
database queries
error handling
logging
worker lifecycle
event subscriptions
```

### UX improvements

Review the full journey:

```text
Open project
→ indexing
→ search
→ select request
→ ask AI
→ inspect context
→ review changes
→ apply
→ history
```

Remove unnecessary clicks/states.

### Code quality

Address:

- duplicated logic
- weak types
- large classes
- unclear names
- missing tests
- inconsistent errors
- leaked subscriptions
- dead code

### Index quality

Use actual repositories and improve:

- ignore rules
- symbol extraction
- dependency resolution
- search ranking
- context ranking

### Buffer

Already approximately **1.5 days** of the phase.

### Dependencies

System-level performance/test findings.

### Outcome

The product moves from:

> Functionally complete

to:

> Maintainable, performant and release-ready.

---

## Phase 19: Packaging, Signing, Updates & Release

**Timeline: 7 days**

### Packaging

Primary:

```text
Windows x64
```

Then other supported targets if required.

### Configure

- electron-builder packaging
- production environment configuration
- ASAR
- Electron fuses
- artifact naming
- icons
- metadata
- installer

### Signing

Prepare:

- Authenticode
- protected CI credentials

macOS later requires:

- Developer ID
- notarization

### Update architecture

Channels:

```text
internal
beta
stable
```

States:

```text
CHECKING
AVAILABLE
DOWNLOADING
READY
FAILED
```

Test:

```text
old version
→ update
→ database migration
→ index compatibility
→ settings retained
→ session retained where appropriate
```

### CI release pipeline

```text
Tag
↓
Build
↓
Tests
↓
Package
↓
SBOM
↓
Security scan
↓
Sign
↓
Internal publish
↓
Install smoke
↓
Beta
↓
Stable
```

### Final golden path

Run against the actual packaged application:

```text
Install
→ Login
→ Import
→ Index
→ Search
→ Select requirement
→ Build context
→ AI
→ ChangeSet
→ Review
→ Apply
→ History
→ Revert
→ Restart
→ Upgrade
```

### Buffer

**~1.5 days**

### Dependencies

Phase 17–18.

### Outcome

A signed, installable, upgradeable enterprise V1.

---

# Dependency Flow

The important dependency chain is:

```text
Foundation
   ↓
Electron Security + IPC
   ↓
Authentication
   ↓
Workspace
   ↓
Persistence
   ↓
Discovery
   ↓
Parsing + Index
   ↓
Incremental Index
   ↓
Search
   ↓
Context Engine
   ↓
Request Model
   ↓
AI
   ↓
ChangeSet
   ↓
Safe Apply
   ↓
History
```

Then:

```text
Request Model ─────→ JIRA / ADO
Network Layer ─────→ Enterprise Proxy / CA
Core Application ──→ Hardening
Hardening ─────────→ Improvements
Improvements ──────→ Release
```

This gives you a crucial property:

**every major module normally integrates once into a stable layer immediately below it.**

You're not developing the AI client, JIRA, indexing, file mutation and UI independently and then trying to join five unfinished systems near the end.

---

# Why JIRA/ADO Comes Later

This is particularly important for development efficiency.

Don't develop this first:

```text
JIRA
 ↓
AI
 ↓
Project
```

Instead:

```text
                    ┌─ Custom Request
                    │
WorkRequest API ────┼─ JIRA
                    │
                    └─ ADO
                         ↓
                   Context Engine
                         ↓
                       AI
```

`CustomRequestProvider` gets the complete feature working first.

When JIRA arrives, you're testing **only the JIRA adapter**, not simultaneously debugging JIRA + context construction + AI + ChangeSet.

The same applies to Azure DevOps.

---

# Where the First Usable Milestones Occur

## Milestone 1: Desktop Foundation

**After Phase 3, ~26 working days**

```text
App
→ Login
→ Project
→ Explorer
→ Monaco
```

## Milestone 2: Repository Intelligence

**After Phase 8, ~69 working days**

```text
Project
→ Scan
→ Parse
→ Index
→ Watch
→ Search
→ Navigate
```

This is already a meaningful repository-intelligence desktop application.

## Milestone 3: AI Vertical Slice

**After Phase 11, ~95 working days**

```text
Project
+
Custom Requirement
↓
Context Engine
↓
AI
↓
Test-generation request workspace
```

## Milestone 4: Core Product Complete

**After Phase 14, ~118 working days**

```text
Requirement
→ Repository Understanding
→ AI
→ ChangeSet
→ Review
→ Apply
→ History
→ Revert
```

At this point, the actual product proposition exists.

## Milestone 5: Enterprise Ready

**After Phase 16, ~134 working days**

Adds:

```text
JIRA
ADO
Proxy
CA
Settings
Diagnostics
```

## Milestone 6: Production V1

**~159 working days**

After hardening, architectural improvement, packaging and release validation.

---

# Final Timeline

|   # | Phase                             |                Total |
| --: | --------------------------------- | -------------------: |
|   0 | Architecture & framework setup    |           **5 days** |
|   1 | Electron security & IPC           |           **7 days** |
|   2 | Authentication                    |           **6 days** |
|   3 | Workspace, explorer & editor      |           **8 days** |
|   4 | SQLite & persistence              |           **5 days** |
|   5 | Project discovery & scanner       |           **8 days** |
|   6 | Parsing (TS/JS + Java) & indexing |          **15 days** |
|   7 | Workers & incremental indexing    |           **8 days** |
|   8 | Search & repository intelligence  |           **7 days** |
|   9 | Context Engine (test-aware)       |          **11 days** |
|  10 | WorkRequest & Custom Request      |           **5 days** |
|  11 | AI Agent & test-gen workspace     |          **10 days** |
|  12 | ChangeSet & review                |           **8 days** |
|  13 | Safe apply, rollback & revert     |           **9 days** |
|  14 | History, audit & Git              |           **6 days** |
|  15 | JIRA & Azure DevOps               |           **9 days** |
|  16 | Settings, proxy, CA & diagnostics |           **7 days** |
|  17 | Security, testing & performance   |          **11 days** |
|  18 | Improvement & refinement          |           **7 days** |
|  19 | Packaging, signing & release      |           **7 days** |
|     | **Total**                         | **159 working days** |

## Overall Estimate

**159 working days**

Equivalent to approximately:

- **31.8 working weeks**
- **~7.5 calendar months** for one full-time developer
- Core product functionality reaches completion around **Day 118**

Use **159 days as the engineering plan**, while keeping **Phase 17 and Phase 18 intact even if earlier phases use less time**. Those two phases are where the initially correct architecture becomes a genuinely solid enterprise desktop product rather than accumulating shortcuts just before release.
