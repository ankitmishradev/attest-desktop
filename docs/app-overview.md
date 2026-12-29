# AI Test Gen Desktop Application V1 - Summary

> **About this document:** A one-page summary of the whole product, intended as the quick entry point to the document set.
>
> **About the software:** AI Test Gen is an authenticated Electron desktop application for test engineers. The user signs in, imports a local project, and the app indexes it locally to build _source code context_. The user then selects a request (a custom prompt, a JIRA issue, or an Azure DevOps work item) as _user request context_. The app sends both contexts to a server-side AI agent, which returns a structured proposal to generate or update tests (Playwright JS/TS, Selenium Java, REST Assured). Nothing is written to disk until the user reviews the diffs, accepts or rejects each file, and the app applies the changes safely with conflict checks, snapshots, history, and revert. It is not a general chatbot, a Q&A tool, or an autonomous agent, and V1 does not execute commands.

The application brings together project exploration, intelligent project indexing, request-driven test generation, controlled AI-assisted changes, change history, and integrations in one desktop experience.

## Project Purpose

A **desktop application** for **test engineers** where:

- Users must **authenticate** with an account
- Users import their project (source code)
- Users integrate requests from **JIRA**, **ADO**, or **custom prompts**
- The app sends **BOTH contexts** to an AI agent on the server
- AI agent returns proposed changes
- Users review and approve before implementation
- **NOT** a general-purpose AI chatbot

---

## Three Pillars of the Architecture

### 1. **Authentication Layer**

- Required before accessing any features
- Account-based access control
- Session token management
- Secure credential storage
- Audit trail with user identity

### 2. **Dual-Context Model**

Requests MUST have:

1. **Source Code Context** – From imported and indexed project
2. **User Request Context** – From JIRA/ADO/custom

The app **rejects requests** missing either context.

### 3. **Change Review Workflow**

1. AI Agent generates proposal
2. User reviews proposed changes
3. User approves/rejects individual files
4. Changes applied only after approval

---

## User Journey

```mermaid
flowchart TB

    subgraph SETUP["SETUP"]
        A["Authenticate"]
        B["Import Project"]
        A --> B
    end

    subgraph CONTEXT["BUILD CONTEXT"]
        C["Explore & Index<br/>(Source Code Context)"]
        D["Select Request<br/>JIRA / ADO / Custom Prompt<br/>(Request Context)"]
        C --> D
    end

    subgraph AI["AI PROCESSING"]
        E["Submit to AI Agent<br/>Source Code + Request"]
        F["Generate Proposals"]
        E --> F
    end

    subgraph REVIEW["HUMAN REVIEW"]
        G{"Review Changes"}
        H["Apply Approved Changes"]
        G -->|Accept| H
        G -->|Reject| E
    end

    subgraph TRACK["TRACEABILITY"]
        I[("History")]
        J["Link to Request"]
        I --> J
    end

    B --> C
    D --> E
    F --> G
    H --> I
```

---

## Request Sources

### JIRA Integration

- Connect JIRA account
- Browse issues/tasks
- Select issue to work on
- Request context extracted automatically

### Azure DevOps (ADO) Integration

- Connect ADO account
- Browse work items
- Select work item
- Requirements linked to changes

### Custom Prompts

- Write requirements directly
- Paste from documents
- Ad-hoc task descriptions
- Full context integration

---

## Key Principle Changes

- Link requirements to your project
- Strictly structured AI assistance
- Two required contexts (project + request)
- Must be authenticated

---

## Validation Rules

### Invalid:

- No authentication
- No project imported
- No request context provided
- General questions without project context
- Requests without clear requirement/task

### Valid:

- Authenticated user
- Project imported and indexed
- Request from JIRA/ADO/custom
- Clear source code and request contexts
- Linked to tracked requirements

---

## What This Means for Development

### For Test Engineers

1. Must authenticate before accessing app
2. Can only get AI assistance with tracked work
3. All changes are traceable to requirements
4. No free-form code generation or Q&A; only test generation/updates (Playwright JS/TS, Selenium Java, REST Assured)

### For the System

1. Every AI request is contextual
2. No processing without both contexts
3. User approval before code changes
4. Full audit trail of who changed what

### For Requirements Tracking

1. Requirements live in JIRA/ADO (source of truth)
2. Changes linked back to requirements
3. No orphaned code changes
4. Clear accountability and traceability

---

## Critical Differentiators

This is **NOT**:

- ChatGPT for code
- General-purpose AI assistant
- Autonomous code modification tool
- Unrestricted automation

This **IS**:

- Requirement-driven code generation
- Authenticated and audited
- User-approved changes only
- Traceable and reversible

---

## Configuration

### In Scope (V1)

- User authentication
- JIRA integration
- ADO integration
- Custom prompt input
- Dual-context validation
- Project import
- File indexing
- Change review and approval

### Out of Scope (V1)

- Cloud deployment
- Organization-level tenancy
- Plugin marketplace
- Autonomous Git operations
- Unrestricted terminal access
- Command execution (tests/build/lint) from the app
- Python indexing (V1 indexes TypeScript/JavaScript and Java)
