# Dev Docs Workflow System

## The Problem This Solves

> "Claude is like an extremely confident junior dev with extreme amnesia, losing track of what they're doing easily."

Without dev docs:
- ❌ Claude loses track of the plan after 30 minutes
- ❌ Goes off on tangents and forgets original goal
- ❌ After auto-compaction, Claude has no idea what was being worked on
- ❌ You have to re-explain everything in the new session

With dev docs:
- ✅ Claude stays focused on the plan
- ✅ Progress is tracked with clear checklists
- ✅ After compaction, just say "continue" and Claude picks up where it left off
- ✅ All relevant context is preserved across sessions

## System Overview

The dev docs system creates three files for every feature or large task:

```
~/git/yourproject/dev/active/feature-name/
├── feature-name-plan.md      # The approved implementation plan
├── feature-name-context.md   # Key files, decisions, current state
└── feature-name-tasks.md     # Checklist of work items
```

## The Three Files

### 1. `*-plan.md` - The Implementation Plan

Contains the approved plan from planning mode.

**Structure**:
```markdown
# Feature Name

## Executive Summary
Brief overview of what we're building and why.

## Requirements
- Functional requirements
- Non-functional requirements
- Constraints

## Architecture
High-level architectural approach.

## Implementation Phases

### Phase 1: Foundation
**Goal**: [What this phase accomplishes]

**Tasks**:
- [ ] Task 1
- [ ] Task 2

**Files to modify**:
- `path/to/file1.ts` - [What changes]
- `path/to/file2.ts` - [What changes]

### Phase 2: Core Logic
...

### Phase 3: Integration
...

## Testing Strategy
How to test this feature.

## Rollout Plan
How to deploy this feature.

## Success Criteria
How we know when we're done.

## Risks & Mitigation
Potential issues and how to handle them.
```

**Purpose**:
- Reference for what we're trying to accomplish
- High-level roadmap
- Source of truth for requirements

**When to update**:
- Rarely - only if requirements change significantly
- Plan is mostly read-only once approved

### 2. `*-context.md` - The Living Context Document

Contains all the relevant context Claude needs to continue work.

**Structure**:
```markdown
# Feature Context

**Last Updated**: 2025-01-18 14:30

## Current Status
[What phase/task we're currently working on]

## Current State
- ✅ Phase 1 complete
- 🚧 Phase 2 in progress (Task 2.3)
- ⏳ Phase 3 not started

## Key Files

### Backend
- `apps/server/src/controllers/UserController.ts` - Handles user endpoints
- `apps/server/src/services/UserService.ts` - Business logic for users
- `apps/server/src/repositories/UserRepository.ts` - Database access

### Frontend
- `apps/client/src/features/users/UserList.tsx` - User list component
- `apps/client/src/api/users.api.ts` - API client functions

## Important Decisions

### [Decision Title]
**Date**: 2025-01-18
**Decision**: [What was decided]
**Rationale**: [Why this approach was chosen]
**Alternatives Considered**: [Other options]

## Current Implementation Details

### User Service Pattern
We're using the Controller → Service → Repository pattern.
Controllers handle HTTP, Services contain business logic.

### Authentication
Using JWT tokens stored in httpOnly cookies.

## Dependencies
- User feature depends on Auth feature
- Auth feature is complete (merged to main)

## Known Issues
- [ ] UserService needs better error handling (Issue #123)
- [ ] TypeScript errors in UserList.tsx (fixing next)

## Next Steps
1. Fix TypeScript errors in UserList
2. Add error boundaries
3. Write integration tests

## Related Documentation
- [API Documentation](../../docs/api/users.md)
- [Architecture Diagram](../../docs/architecture/user-flow.png)
```

**Purpose**:
- Living document of current state
- Quick reference for key files
- Record of important decisions
- Next steps after session ends

**When to update**:
- After completing major tasks
- Before compacting conversation
- When making important decisions
- When discovering new relevant files

### 3. `*-tasks.md` - The Task Checklist

Granular checklist of work items.

**Structure**:
```markdown
# Feature Tasks

**Last Updated**: 2025-01-18 14:30

## Phase 1: Foundation ✅

- [x] Set up database schema
- [x] Create Prisma models
- [x] Run migrations
- [x] Create repository layer

## Phase 2: Backend Implementation 🚧

### Controllers
- [x] Create UserController
- [x] Add GET /users endpoint
- [x] Add GET /users/:id endpoint
- [ ] Add POST /users endpoint
- [ ] Add PUT /users/:id endpoint
- [ ] Add DELETE /users/:id endpoint

### Services
- [x] Create UserService
- [x] Implement getUserById
- [x] Implement getUsers with pagination
- [ ] Implement createUser with validation
- [ ] Implement updateUser
- [ ] Implement deleteUser

### Testing
- [ ] Write UserService unit tests
- [ ] Write UserController integration tests
- [ ] Write API end-to-end tests

## Phase 3: Frontend Implementation ⏳

- [ ] Create UserList component
- [ ] Create UserDetail component
- [ ] Create UserForm component
- [ ] Add TanStack Query hooks
- [ ] Add routes
- [ ] Add error handling

## Cross-Cutting Concerns

- [ ] Error handling in all catch blocks
- [ ] Logging with proper context
- [ ] Input validation
- [ ] Permission checks
- [ ] Documentation updates
```

**Purpose**:
- Granular task tracking
- Progress visibility
- Ensures nothing is forgotten

**When to update**:
- Mark tasks complete IMMEDIATELY after finishing them
- Add new tasks as they're discovered
- Before compacting conversation
- When starting a new session

## Workflow

### Starting a New Feature

1. **Enter Planning Mode**
   ```
   /plan Create user management feature
   ```

2. **Review and Refine Plan**
   - Read through the plan carefully
   - Catch any mistakes or misunderstandings
   - Ask questions if anything is unclear

3. **Accept Plan**
   - Once satisfied, accept the plan

4. **Create Dev Docs**

   Option A: Use slash command
   ```
   /create-dev-docs
   ```

   Option B: Manual prompt
   ```
   Create dev docs for this plan in ~/git/myproject/dev/active/user-management/

   Create three files:
   1. user-management-plan.md - The full approved plan
   2. user-management-context.md - Key files and decisions
   3. user-management-tasks.md - Granular task checklist
   ```

5. **Start Implementation**
   ```
   Implement Phase 1 tasks from the plan
   ```

### During Implementation

1. **Work on specific sections**
   ```
   Implement tasks 2.1-2.3 from the backend section
   ```

2. **Update tasks immediately**
   ```
   After finishing each task, update user-management-tasks.md:
   - Mark completed tasks with [x]
   - Add any new tasks discovered
   ```

3. **Periodic context updates**
   ```
   Update user-management-context.md with:
   - Any new key files discovered
   - Important implementation decisions
   - Current status
   ```

4. **Before running low on context**
   ```
   /update-dev-docs
   ```

   Or manually:
   ```
   Update the dev docs before we compact:
   - Mark all completed tasks
   - Add next steps to context.md
   - Note any important decisions made
   - List any files we're currently working on
   ```

### After Compaction (New Session)

Simply say:
```
Continue
```

Claude will:
1. Read the three dev doc files
2. Understand current state
3. Pick up where it left off

## Slash Commands

### `/dev-docs`
Creates comprehensive strategic plan with all three files.

**Usage**:
```
/dev-docs
```

**What it does**:
1. Analyzes your request
2. Researches the codebase
3. Creates detailed plan
4. Generates all three files automatically

### `/create-dev-docs`
Converts an approved plan into dev doc files.

**Usage**: (After accepting a plan from planning mode)
```
/create-dev-docs
```

**What it does**:
1. Takes the approved plan
2. Creates plan.md
3. Generates context.md with key files
4. Breaks plan into granular tasks.md

### `/update-dev-docs`
Updates dev docs before compaction.

**Usage**:
```
/update-dev-docs
```

**What it does**:
1. Marks completed tasks
2. Updates context with current state
3. Adds next steps
4. Notes any important decisions made

## Best Practices

### DO:
- ✅ Create dev docs for ANY feature or large task
- ✅ Update tasks.md IMMEDIATELY after completing each task
- ✅ Update dev docs before compacting
- ✅ Re-read dev docs at the start of each session
- ✅ Keep context.md focused on CURRENT state
- ✅ Add new tasks as they're discovered

### DON'T:
- ❌ Try to remember everything in your head
- ❌ Batch task updates (update immediately!)
- ❌ Forget to update before compacting
- ❌ Leave dev docs outdated
- ❌ Mix completed and TODO items in context.md
- ❌ Keep irrelevant information in context.md

## File Organization

```
~/git/yourproject/
├── dev/
│   ├── active/                    # Current work
│   │   ├── user-management/
│   │   │   ├── user-management-plan.md
│   │   │   ├── user-management-context.md
│   │   │   └── user-management-tasks.md
│   │   │
│   │   ├── auth-refactor/
│   │   │   ├── auth-refactor-plan.md
│   │   │   ├── auth-refactor-context.md
│   │   │   └── auth-refactor-tasks.md
│   │   │
│   │   └── payment-integration/
│   │       ├── payment-integration-plan.md
│   │       ├── payment-integration-context.md
│   │       └── payment-integration-tasks.md
│   │
│   ├── completed/                 # Finished features
│   │   └── [archived feature folders]
│   │
│   └── templates/                 # Templates for new features
│       ├── plan-template.md
│       ├── context-template.md
│       └── tasks-template.md
│
├── docs/                          # Project documentation
│   ├── architecture/
│   ├── api/
│   └── guides/
│
└── [your code]
```

## Templates

See the `templates/` folder for starter templates:
- `plan-template.md` - Strategic plan template
- `context-template.md` - Context document template
- `tasks-template.md` - Task checklist template

## Integration with CLAUDE.md

Add this section to your project's `CLAUDE.md`:

```markdown
## Dev Docs Workflow

### Starting Large Tasks

When exiting plan mode with an accepted plan:

1. **Create Task Directory**:
   ```bash
   mkdir -p ~/git/project/dev/active/[task-name]/
   ```

2. **Create Documents**:
   - `[task-name]-plan.md` - The approved plan
   - `[task-name]-context.md` - Key files, decisions
   - `[task-name]-tasks.md` - Checklist of work

3. **Update Regularly**: Mark tasks complete immediately

### Continuing Tasks

- Check `/dev/active/` for existing tasks
- Read all three files before proceeding
- Update "Last Updated" timestamps
```

## Real-World Example

See [examples/dev-docs-example/](../examples/dev-docs-example/) for a complete example of a real feature's dev docs.

## Why This Works

### Before Dev Docs:
```
Session 1:
You: "Let's add user management"
Claude: [Creates plan, starts implementing]
[30 minutes later, context getting full]

Session 2:
You: "Continue"
Claude: "Continue with what? I don't see any context about what we were doing."
You: [Spends 10 minutes re-explaining everything]
```

### After Dev Docs:
```
Session 1:
You: "Let's add user management"
Claude: [Creates plan]
You: "/create-dev-docs"
Claude: [Creates all three files]
Claude: [Implements Phase 1]
[Context getting full]
You: "/update-dev-docs"
Claude: [Updates all files with progress]

Session 2:
You: "Continue"
Claude: [Reads dev docs]
Claude: "Continuing with Phase 2, tasks 2.4-2.6. I see we completed the repository layer and are now working on the service layer..."
```

## Next Steps

1. Create your first dev docs manually to understand the system
2. Set up the slash commands (see [../slash-commands/README.md](../slash-commands/README.md))
3. Try it on a real feature
4. Iterate and customize templates to your needs
