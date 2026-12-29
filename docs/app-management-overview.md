# AI Test Gen Desktop Application V1 - Management Overview

> **About this document:** A non-technical, stakeholder-level description of what V1 does, who it serves, what is in and out of scope, the user journey, priorities, success measures, and risks. Technical design lives in the Architecture Overview and Development Blueprint, and the schedule in the Development Timelines.
>
> **About the software:** AI Test Gen is an authenticated Electron desktop application for test engineers. Users sign in, import a local project, and the app indexes it locally to understand the code (source code context). They then pick a request from a custom prompt, JIRA, or Azure DevOps (user request context). Both contexts go to a server-side AI agent, which proposes new or updated tests (Playwright JS/TS, Selenium Java, REST Assured). Users review every change, accept or reject individual files, and only then does the app apply them safely, with full history, traceability to the originating request, and the ability to revert. Local processing is deterministic and AI reasoning runs on the server, and V1 does not run commands.

## 1. Executive Summary

The Desktop Application V1 is intended to provide test engineers with a single intelligent workspace for understanding, navigating, and safely generating and updating automated tests in software projects (Playwright with JavaScript/TypeScript, Selenium with Java, and REST Assured API tests).

The application brings together project exploration, intelligent project indexing, request-driven test generation, controlled AI-assisted changes, change history, and integrations in one desktop experience.

The core principle is simple:

> **The application requires authenticated access, understands the project, processes user requests with proper context, proposes changes, and keeps the user in control of what is finally applied.**

V1 is focused on delivering a practical and controlled desktop experience rather than autonomous software development. Users must authenticate with an account to access the application. Once authenticated, users can import a project, explore its contents, make requests (from integrated sources like JIRA, ADO, or custom prompts), review proposed modifications from the AI agent, accept or reject them, and maintain a clear history of activity.

**Important:** This is not a general-purpose AI chatbot. It strictly requires two types of contexts:

1. **Source Code Context** – the imported project
2. **User Request Context** – from integrated sources (JIRA, ADO, written requirements) or custom prompts

---

## 2. Business Objective

Software projects are increasingly complex. Test engineers often spend significant time understanding unfamiliar code, locating relevant files, tracing dependencies, writing automation, and keeping it aligned with changing requirements.

The Desktop Application aims to reduce this effort by providing an intelligent project workspace that can build contextual understanding of a repository and assist users directly within their development workflow.

### Primary objectives

- Require authenticated user access to ensure accountability and security.
- Build contextual understanding of a repository combined with user requests from integrated sources.
- Process requests only when both source code context and user request context are available.
- Reduce time spent understanding existing projects.
- Make project knowledge easier to access through controlled contextual interactions.
- Accelerate development and test-automation activities based on tracked requirements.
- Provide controlled assistance for generating and modifying project files.
- Maintain user oversight over AI-generated changes.
- Improve traceability of automated actions.
- Provide a scalable foundation for additional intelligent development capabilities.

---

## 3. Target Users

### Test Automation Engineers

Test engineers can use the application to:

- Understand application functionality and existing test coverage.
- Identify relevant application components.
- Generate automated test scenarios and test code.
- Modify existing automation suites.
- Review proposed test changes before accepting them.

---

## 4. V1 User Journey

The primary user journey is designed to remain straightforward, with authentication as the entry point.

```text
Launch Application
      ↓
Authenticate with Account
      ↓
Import Project (Source Code Context)
      ↓
Application Understands and Indexes Project
      ↓
Explore Files / Search Project
      ↓
Provide Request Context (from JIRA, ADO, Requirements, or Custom Prompt)
      ↓
Agent Receives: Source Code Context + User Request Context
      ↓
Agent Analyzes with Both Contexts
      ↓
Response / Proposed Changes
      ↓
Review Changes
      ↓
Accept or Reject
      ↓
Apply Approved Changes
      ↓
Project Knowledge Updated
      ↓
Activity Recorded in History
```

This workflow ensures that intelligence and automation are available only with proper authentication and both required contexts—source code and user request.

---

# 5. Major Functional Areas

V1 will be organized around the following major sections:

1. Authentication
2. Project
3. File Explorer and Viewer
4. Search
5. Requests and Integrations
6. Chat and Intelligent Assistance
7. Changes
8. History
9. Profile
10. Settings

---

## 5a. Authentication and Access Control

Authentication is the **first requirement** before users can access any application features.

### Key functionality

Users must:

- Enter valid account credentials to access the application.
- Have their credentials validated against the authentication service.
- Maintain active session tokens for the duration of their work.
- Automatically re-authenticate when sessions expire.
- Log out cleanly when finished.

### Session management

- Session tokens are securely stored using the operating system's credential storage.
- Tokens are validated on application startup and periodically refreshed.
- Logout clears all tokens and session data immediately.
- All activity is tracked with the authenticated user's identity.

### Management value

This ensures accountability, security, and proper audit trails for all changes made through the application. Only authorized users can access projects and generate AI-assisted changes.

---

## 5b. Request Integration and Dual-Context Model

The application integrates with JIRA, Azure DevOps, and custom request sources.

### Key functionality

Users can:

- Connect their JIRA and ADO accounts securely.
- Browse and select issues or work items from these systems.
- Import requirements from documents or paste custom prompts.
- Link requests directly to their imported project.

### Dual-context enforcement

**Critical principle:** The application is not a general-purpose chatbot.

- Every request to the AI agent requires BOTH source code context (from the project) AND user request context (from JIRA/ADO/custom).
- The application prevents submissions without both contexts.
- Users must have an active project imported and a request selected.

### Integration benefits

- Requirements are tracked in a single source of truth (JIRA/ADO).
- Changes remain linked to their originating requirements.
- Test engineers can focus on what matters: implementing tracked work.
- The application maintains a complete audit trail of which requirement led to which changes.

---

## 6. Project Management

The Project section is the starting point of the application.

### Key functionality

Users can:

- Import an existing local project.
- Open recently accessed projects.
- View basic project information.
- Identify whether the project uses Git.
- See the current project status.
- Refresh or rebuild project understanding when required.

### Automatic project understanding

When a project is imported, the application analyses its structure and identifies information such as:

- Source-code files.
- Test files.
- Programming languages.
- Frameworks.
- Project configuration.
- Important modules.
- Relationships between files.

The application performs this activity in the background so users can begin exploring the project without waiting for the entire analysis to complete.

### Management value

This establishes the project as an intelligent workspace rather than simply opening a folder of files.

---

## 7. File Explorer and Project Viewer

The application includes an integrated project explorer similar to modern development tools.

### File Explorer

Users can:

- Browse folders and files.
- Expand and collapse project directories.
- Identify modified or newly added files.
- Navigate directly to files referenced by the intelligent assistant.
- View Git-related file status where available.

### File Viewer

Users can open source files without leaving the application.

The viewer provides:

- Source-code formatting and syntax highlighting.
- Line numbers.
- File search.
- Multiple open files.
- Navigation to a specific line referenced by the assistant.

For V1, the viewer is primarily focused on exploration and review rather than replacing a full development IDE.

---

## 8. Intelligent Project Indexing

Project indexing allows the application to understand and efficiently search a software project.

Instead of repeatedly scanning every file whenever a user asks a question, the application creates a structured local understanding of the project.

### Information captured

The index can identify:

- Files and folders.
- Classes.
- Functions and methods.
- Interfaces.
- Components.
- Tests.
- Important dependencies.
- Relationships between project modules.

### Continuous updates

The application monitors the project for changes.

When files are added, modified, or removed, only the affected information is updated rather than rebuilding the entire project understanding.

### Business benefit

This enables faster responses, better contextual accuracy, and improved usability for larger enterprise projects.

---

## 9. Project Search

Users can search the project from one place.

V1 supports three primary search approaches.

### File Search

Find files or folders using their names.

### Content Search

Find specific text or implementation details across project files.

### Symbol Search

Locate technical project elements such as:

- Classes.
- Functions.
- Methods.
- Interfaces.
- Components.

Search results allow users to navigate directly to the relevant file and location.

---

## 10. Request-Driven Test Generation

The request workspace (Chat) is the main interface between the user and the AI agent for the project. It is not a Q&A interface.

**Critical distinction:** Unlike a generic chatbot, the agent works **strictly** with two contexts:

1. **Source Code Context** – the indexed project
2. **User Request Context** – from integrated sources (JIRA, ADO) or written requirements

The agent will not respond to general questions, code-explanation requests, or anything outside this dual-context model. In V1 the supported requests are: generate new tests, update existing tests, and propose multi-file test changes (tests, page objects, fixtures, test data).

### Integrated Request Sources

User requests can come from (in delivery order):

- **Custom Prompts** – User-defined task descriptions or pasted requirements.
- **JIRA** – Tasks, stories, and issues imported from JIRA.
- **Azure DevOps (ADO)** – Work items and requirements from ADO.

### Project-aware responses

The agent responds with:

- Proposed test changes based on the request.
- Relevant files and specific source locations used.
- A short analysis of what is covered.

Users can navigate directly from the response to referenced project files.

### Example workflow

1. User imports project (source code context available).
2. User links a JIRA issue describing a feature request (user request context available).
3. User submits the request to the agent.
4. Agent analyzes both contexts and proposes changes.
5. User reviews, accepts, or rejects the proposal.

---

## 11. Local Services and Server AI Agent

Responsibilities are split cleanly: the desktop runs deterministic local services, and **all AI reasoning runs on the server**. No AI model runs locally in V1.

### Local Services (Desktop)

Local services handle tasks that don't require AI reasoning:

#### Project Discovery

- Understand project technologies, structure, frameworks, and configuration.

#### Project Indexing

- Maintain searchable project knowledge.
- Extract symbols, functions, classes, and relationships.

#### Search

- Locate relevant files, symbols, and implementations.

#### Context Building

- Identify the most relevant project information for a user request.
- Collect source code context based on the request specificity.

#### Git Understanding

- Understand the current repository status and existing modifications.
- Track file changes and history.

#### Request Context Preparation

- Collect and structure user request context from JIRA, ADO, or custom input.
- Link requests to relevant project areas.

#### Change Validation

- Ensure proposed operations are valid and safe before they are presented or applied.

### Server AI Agent

The server agent processes dual-context requests:

#### Request Analysis

- Receives source code context (from local indexing).
- Receives user request context (from JIRA/ADO/custom).
- Analyzes both contexts together.

#### Change Generation

- Generates proposed file changes based on both contexts.
- Provides structured proposals with explanations.
- Includes impact analysis and related files.

### Management principle

Local services provide project understanding and governance. The server AI agent provides intelligent change generation using both required contexts. The user maintains final control through change review before application.

---

## 12. Proposed Change Management

This is a central V1 capability.

When intelligent assistance generates code changes, those changes are not immediately written into the user's project.

Instead, the application creates a proposed **Change Set**.

A Change Set can contain:

- New files.
- Modified files.
- Deleted files.
- Multiple related changes generated as part of the same request.

### Example

A user requests:

> "Create automated tests for the login functionality."

The application may propose:

```text
+ tests/login.spec.ts
+ pages/LoginPage.ts
M playwright.config.ts
```

These files appear in the Changes section for review.

---

## 13. Change Review

Before applying modifications, users can inspect exactly what will change.

The review experience will show:

```text
Current Version          Proposed Version

Existing code            Modified code
                         New code
```

Changes are visually highlighted so users can understand additions, modifications, and deletions.

### Available actions

Users can:

- Accept an individual file.
- Reject an individual file.
- Accept all changes.
- Reject all changes.
- Discard the complete proposal.

More granular line-level or block-level approval can be considered after V1.

---

## 14. Safe Application of Changes

Before an approved change is applied, the application verifies that the project file has not unexpectedly changed since the proposal was created.

This prevents a common risk where automated changes overwrite more recent work performed manually or by another tool.

If a conflict is discovered, the application stops the affected modification and asks the user to review the situation.

### Core principle

> **No agent-generated modification should silently overwrite newer user work.**

---

## 15. Reverting Changes

Applied changes remain traceable.

Where safe, users can restore files to their state before an approved Change Set was applied.

The application also verifies whether a file has subsequently been changed before performing a revert.

This creates an additional safety layer for users experimenting with assisted changes.

---

## 16. History

The History section provides visibility into previous application and agent activity.

Users can see activities such as:

- Project imported.
- Project indexed.
- Agent request performed.
- Change proposal created.
- Files accepted or rejected.
- Changes applied.
- Changes reverted.
- Integration events.

### Example

```text
Today

14:32  Generated login automation tests
       3 files proposed
       2 accepted · 1 rejected

13:45  Project index updated
       8 files changed
```

### Business value

History provides transparency and makes automated activity easier to understand and audit.

---

## 17. Integrations

The Integrations section centralizes connections between the desktop application and development tools.

Potential V1 integrations include:

- Git.
- GitHub / GitHub Enterprise.
- Azure DevOps.
- Jira.
- Visual Studio Code.
- IntelliJ IDEA.

The precise set should be finalized based on V1 business priorities.

### Integration management

Users can:

- Configure an integration.
- Connect/authenticate where required.
- Validate the connection.
- View connection status.
- Disconnect.

Sensitive credentials are protected by the operating system rather than stored as normal application data.

---

## 18. Profile

The Profile section combines the signed-in identity with personal desktop preferences.

Identity (read-only, from the authentication provider):

- Name.
- Email.
- Session status.

Preferences (local):

- Preferred editor.
- Privacy preferences.
- Default project behavior.

---

## 19. Settings

Settings provide users with control over the desktop experience.

### General

- Startup behavior.
- Default project location.
- Recent project preferences.

### Appearance

- Light/dark theme.
- Display density.
- Font size.

### Project and Indexing

- Automatic indexing.
- Excluded files and folders.
- Project refresh/re-index.

### Agent Preferences

- Agent permissions.
- Parallel task limits.
- Command execution preferences.

### Integrations

- Git configuration.
- Preferred IDE.
- Connected tools.

### Network

- Corporate proxy configuration.
- Enterprise certificates.
- Connection diagnostics.

### Privacy

- Diagnostic collection.
- Telemetry preferences.
- Sensitive-file exclusions.

---

## 20. Agent Permissions and User Control

Different agent operations carry different levels of risk.

V1 therefore categorizes operations.

| Type      | Example                             | V1 behavior                          |
| --------- | ----------------------------------- | ------------------------------------ |
| Read      | Read and understand project files   | Automatically allowed within project |
| Search    | Search repository                   | Automatically allowed                |
| Propose   | Generate code changes               | Allowed, but does not modify files   |
| Write     | Add/update/delete files             | Requires review and approval         |
| High Risk | Push, deploy, any command execution | Not permitted in V1                  |

V1 does not execute commands (tests, build, lint). Users run generated tests outside the application.

This allows useful automation while preserving user control.

---

## 21. Privacy and Security

Security is especially important because the application works directly with enterprise source code.

V1 is designed around several principles.

### Project boundaries

Agents can work only within the project explicitly opened by the user.

### Sensitive files

Files likely to contain credentials, private keys, secrets, or environment configuration can be excluded from intelligent processing.

### Protected credentials

Integration credentials are protected using operating-system security features.

### Controlled commands

The application does not execute commands in V1; the only external process is the local Git executable (read-only).

### Controlled changes

AI-generated modifications require the Change Review process.

### Secure distribution

Production application packages and updates should be digitally signed and verified.

---

## 22. Offline Capability

The desktop application is designed to retain substantial functionality without continuous network connectivity.

Available local functionality includes:

- Project browsing.
- File viewing.
- Project indexing.
- Project search.
- Local Git information.
- Local history.
- Review of existing proposed changes.

Features dependent on externally configured services may temporarily become unavailable without preventing the user from continuing local project work.

---

## 23. Performance Expectations

V1 should provide a responsive desktop experience even when analysing reasonably large repositories.

Key expectations include:

- Users should see the project explorer quickly after opening a project.
- Indexing occurs in the background.
- Users can continue exploring files while analysis is running.
- Only changed project files are re-analysed after initial indexing.
- Long-running operations can be cancelled.
- Progress is visible for significant background operations.

Performance will be validated across small, medium, and large representative enterprise repositories before production release.

---

## 24. Error Handling and Recovery

The application should communicate failures in business-friendly language rather than exposing technical exceptions.

Examples:

```text
Project indexing could not process 3 files.
The remaining project is available normally.
```

```text
This file changed after the proposed modification was generated.
Review the latest version before applying the change.
```

```text
Git is not available on this machine.
Project exploration and indexing can continue without Git functionality.
```

Individual feature failures should not make the complete desktop application unusable wherever graceful degradation is possible.

---

## 25. V1 Functional Scope Summary

### Included in V1

- Desktop application.
- Project import.
- File explorer.
- Source viewer.
- Project understanding/indexing.
- Project search.
- Request-driven test generation (no Q&A chat).
- Local services (deterministic; all AI reasoning on the server).
- Project-aware context.
- Proposed code changes.
- Change comparison.
- Accept/reject workflow.
- Safe change application.
- Change history.
- Revert capability.
- Git awareness.
- Integration management.
- Profile/preferences.
- Settings.
- Agent permissions.
- Enterprise proxy support.
- Logging and diagnostics.
- Secure application updates.

### Recommended after V1

- Line/hunk-level change approval.
- Multiple projects within a single workspace.
- Advanced dependency visualizations.
- More development-tool integrations.
- Extended Git workflows.
- Team collaboration features.
- Additional specialized agents.
- Controlled autonomous workflows.
- Plugin/extension capabilities.

---

## 26. Recommended V1 Priorities

### Priority 1: Project Intelligence

Deliver excellent project import, indexing, exploration, and search.

Without reliable project understanding, intelligent assistance will not provide sufficient value.

### Priority 2: Contextual Assistance

Ensure users can ask questions and receive answers grounded in the actual project.

### Priority 3: Safe Change Generation

Develop a reliable proposal, review, accept/reject, and apply workflow.

This is the primary differentiator between a project chatbot and a practical development assistant.

### Priority 4: Traceability and Recovery

Deliver history, conflict detection, and revert capability so users can confidently use assisted changes.

### Priority 5: Enterprise Readiness

Complete security, proxy support, credentials, diagnostics, signing, and update management.

---

## 27. V1 Success Measures

Management evaluation should focus on user outcomes rather than number of technical components delivered.

Recommended measures include:

| Area                  | Desired outcome                                                            |
| --------------------- | -------------------------------------------------------------------------- |
| Project onboarding    | User can import and begin exploring a project with minimal setup           |
| Project understanding | Relevant project information can be located quickly                        |
| Assistance quality    | Agent references relevant files and implementation context                 |
| Change safety         | No automated modification bypasses user review                             |
| User control          | Individual proposed files can be accepted or rejected                      |
| Reliability           | Individual analysis failures do not make the entire project unusable       |
| Traceability          | Important agent and change actions are visible in history                  |
| Recovery              | Applied changes can be safely reverted when conditions allow               |
| Performance           | Users can continue working while project analysis runs                     |
| Enterprise readiness  | Application operates with expected corporate security and network controls |

---

## 28. Key Risks

### Over-automation

Allowing agents to modify projects without adequate review could reduce user trust.

**V1 response:** Changes remain proposal-based and user-controlled.

### Large project performance

Large enterprise repositories may contain tens of thousands of files.

**V1 response:** Background and incremental indexing prevents unnecessary full-project processing.

### Incorrect or incomplete project context

Assistance quality depends on selecting relevant project information.

**V1 response:** Project indexing, structured search, and context selection are treated as core product capabilities.

### Existing work being overwritten

A file may change between proposal generation and approval.

**V1 response:** The application verifies the file before applying the proposal and stops when a conflict exists.

### Enterprise environments

Corporate proxy, certificate, security, and software-distribution restrictions can affect adoption.

**V1 response:** These are considered product requirements for the desktop release rather than post-production support items.

---

## 29. V1 Release Outcome

At the end of V1, the expected product experience is:

> A user can open a real software project, allow the desktop application to understand it, explore and search the repository, ask project-specific questions, request implementation or test changes, inspect exactly what the agents propose, accept or reject those changes, apply them safely, and see a history of what happened.

The objective is not to create a fully autonomous developer in V1.

The objective is to establish a **trusted intelligent development workspace** that combines project understanding, useful automation, controlled modification, and traceability.

---

## 30. Management Recommendation

V1 should be considered successful if the team delivers the following end-to-end experience exceptionally well:

**Project → Understand → Explore → Ask → Generate → Review → Accept/Reject → Apply → Track → Revert**

This provides a strong base for later capabilities such as deeper test automation, additional specialized agents, richer Git workflows, team collaboration, additional integrations, and controlled autonomous development activities.
