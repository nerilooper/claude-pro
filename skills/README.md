# Skills Setup Guide

## Overview

Skills in Claude Code are reusable guideline documents that Claude can reference. This setup includes an **auto-activation system** that ensures Claude actually uses them.

## The Problem Skills Solve

Without skills auto-activation:
- ❌ Claude ignores skill files even with matching keywords
- ❌ Inconsistent code patterns across the codebase
- ❌ Have to manually remind Claude to check guidelines
- ❌ Skills sit unused despite taking time to create

With skills auto-activation:
- ✅ Skills automatically activate based on context
- ✅ Consistent patterns enforced across all code
- ✅ Claude loads relevant guidelines before starting work
- ✅ Zero manual reminders needed

## Skill Structure (Following Anthropic Best Practices)

### Main Skill File (< 500 lines)
```markdown
# Skill: Backend Development Guidelines

## Skill Metadata
- Domain: Backend Development
- Priority: High
- Type: Domain Skill
- Enforcement: Suggest
- Related Skills: database-verification, testing-guidelines

## Quick Reference
### Architecture Pattern (Hexagonal/Clean Architecture)
HTTP Request → Controller Adapter → Application Service → Domain Entity → Repository Port → Repository Adapter → Database

### Key Principles
1. Domain Layer: Core business logic, entities, value objects
2. Application Layer: Use cases, orchestration
3. Adapters: Controllers (input), Repositories (output)
4. Dependency Inversion: Inner layers never depend on outer layers

## DDD Building Blocks
- Entities: Business objects with identity
- Value Objects: Immutable domain concepts
- Aggregates: Consistency boundaries
- Domain Services: Multi-entity logic
- Domain Events: Significant state changes

## Core Patterns
- Controller Adapters with Zod validation
- Application Services (Use Cases)
- Repository Ports & Adapters
- Error Handling & Telemetry

## Resources
- [Domain Entities](./resources/domain-entities.md)
- [Value Objects](./resources/value-objects.md)
- [Use Cases](./resources/use-cases.md)
- [Repository Patterns](./resources/repositories.md)
- [Error Handling & Telemetry](./resources/error-handling.md)
```

### Resource Files (Detailed Documentation)
- `resources/domain-entities.md` - Entity patterns and examples
- `resources/value-objects.md` - Value object implementations
- `resources/aggregates.md` - Aggregate root patterns
- `resources/use-cases.md` - Application service patterns
- `resources/repositories.md` - Port/Adapter implementation
- `resources/error-handling.md` - Error reporting and telemetry
- `resources/testing.md` - Testing DDD layers

## Skill Types

### 1. Domain Skills (Enforcement: suggest)
Guidelines for specific areas of development:
- `backend-dev-guidelines` - DDD & Clean Architecture (Hexagonal), Domain Entities, Use Cases, Ports & Adapters
- `frontend-dev-guidelines` - React, hooks, routing, state management
- `workflow-developer` - Complex workflow engine patterns
- `notification-developer` - Email/notification systems
- `testing-guidelines` - Unit, integration, API testing

**When to use**: For establishing consistent patterns in specific domains.

### 2. Guardrail Skills (Enforcement: block)
Critical safety checks that can block operations:
- `database-verification` - Prevents schema errors, enforces Prisma patterns

**When to use**: When mistakes could cause serious issues (data loss, security vulnerabilities).

### 3. Meta Skills (Enforcement: suggest)
Skills about skills:
- `skill-developer` - How to create and structure new skills

**When to use**: When you need to create or improve skills themselves.

## Auto-Activation System

### How It Works

The auto-activation system uses two hooks:

#### 1. UserPromptSubmit Hook
Runs **before** Claude sees your message:
1. Analyzes your prompt for keywords and intent patterns
2. Checks which skills match the context
3. Injects a skill activation reminder into Claude's context

#### 2. Stop Hook (Error Handling Reminder)
Runs **after** Claude finishes:
1. Analyzes which files were edited
2. Detects risky patterns (try-catch, async, database operations)
3. Shows gentle reminder about error handling best practices

### Configuration: `skill-rules.json`

Each skill is configured with:

```json
{
  "backend-dev-guidelines": {
    "type": "domain",
    "enforcement": "suggest",
    "priority": "high",
    "description": "DDD & Clean Architecture: Domain Entities → Use Cases → Adapters",

    "promptTriggers": {
      "keywords": ["backend", "entity", "aggregate", "use case", "domain", "API"],
      "intentPatterns": [
        "(create|add).*?(route|endpoint|entity|use case)",
        "(how to|best practice).*?(backend|domain|DDD)",
        "(domain|business).*?logic"
      ]
    },

    "fileTriggers": {
      "pathPatterns": [
        "**/domain/**/*.ts",
        "**/application/**/*.ts",
        "**/infrastructure/**/*.ts",
        "**/entities/**/*.ts",
        "**/use-cases/**/*.ts"
      ],
      "contentPatterns": [
        "export.*Entity",
        "export.*UseCase",
        "static create\\(",
        "DomainException",
        "reportError"
      ]
    }
  }
}
```

#### Trigger Types:

**Prompt Triggers** (activate based on what you type):
- `keywords`: Exact word matches in your prompt
- `intentPatterns`: Regex patterns to detect intent

**File Triggers** (activate based on files being edited):
- `pathPatterns`: Glob patterns matching file paths
- `contentPatterns`: Regex patterns matching file content

## Installation

### Step 1: Copy Skills to Claude Code Directory

```bash
# Copy all skill files
cp -r ~/Developer/claude-pro/skills/* ~/.claude/skills/

# Or create symlinks for easier updates
ln -s ~/Developer/claude-pro/skills/* ~/.claude/skills/
```

### Step 2: Install Hooks

The auto-activation system requires hooks. See [../hooks/README.md](../hooks/README.md) for installation.

### Step 3: Configure for Your Project

Edit `skill-rules.json` to match your project:
- Update file path patterns
- Add project-specific keywords
- Adjust priorities based on your needs

## Creating New Skills

### Example: Frontend Feature Skill

Let's say you have a complex data grid feature called "Project Catalog":

1. **Create main skill file**: `.claude/skills/project-catalog-developer.md`

```markdown
# Skill: Project Catalog Developer

## Skill Metadata
- Domain: Frontend - Project Catalog Feature
- Priority: High
- Related Skills: frontend-dev-guidelines

## Overview
The Project Catalog is a complex DataGrid-based feature for managing projects.

## Architecture
- Uses MUI DataGridPro
- Custom column configurations
- Virtual scrolling for performance
- Bulk operations support

## Key Files
- `components/ProjectCatalog/ProjectCatalogGrid.tsx` - Main grid component
- `hooks/useProjectCatalogColumns.ts` - Column definitions
- `services/projectCatalog.service.ts` - API integration

## Common Patterns
[Brief overview of common patterns]

## Resources
- [Column Configuration](./resources/project-catalog-columns.md)
- [Bulk Operations](./resources/project-catalog-bulk-ops.md)
- [Performance Guidelines](./resources/project-catalog-performance.md)
```

2. **Add to skill-rules.json**:

```json
{
  "project-catalog-developer": {
    "type": "domain",
    "enforcement": "suggest",
    "priority": "high",
    "description": "Project Catalog DataGrid feature patterns",
    "promptTriggers": {
      "keywords": ["project catalog", "catalog grid", "project grid"],
      "intentPatterns": [
        "project catalog.*?(column|filter|sort)",
        "(how does|explain).*?project catalog"
      ]
    },
    "fileTriggers": {
      "pathPatterns": [
        "**/ProjectCatalog/**/*.tsx",
        "**/hooks/useProjectCatalog*.ts"
      ],
      "contentPatterns": [
        "ProjectCatalogGrid",
        "useProjectCatalogColumns"
      ]
    }
  }
}
```

3. **Create resource files** with detailed documentation.

## Attaching Scripts to Skills

One powerful pattern: reference utility scripts in your skills.

Example in `backend-dev-guidelines.md`:

```markdown
## Testing Authenticated Routes

Use the provided authentication test script:

\`\`\`bash
node scripts/test-auth-route.js http://localhost:3002/api/endpoint
\`\`\`

This script handles:
- Getting refresh token from Keycloak
- Signing token with JWT secret
- Creating cookie header
- Making authenticated request
```

Now when Claude needs to test a route, it knows exactly what script to use instead of creating a new one.

## Best Practices

### DO:
- ✅ Keep main skill files under 500 lines
- ✅ Use progressive disclosure with resource files
- ✅ Include concrete examples with actual code
- ✅ Reference actual scripts and tools
- ✅ Update skills as patterns evolve (e.g., traditional layered → DDD)
- ✅ Use specific, descriptive trigger patterns
- ✅ Include both intent patterns and file patterns
- ✅ Show complete flow from request to domain to persistence
- ✅ Demonstrate dependency inversion (ports/adapters)
- ✅ Include validation patterns (Zod, domain validation)

### DON'T:
- ❌ Create monolithic 1500+ line skill files
- ❌ Duplicate content between skills and documentation
- ❌ Use overly generic trigger keywords (e.g., just "code")
- ❌ Forget to add new skills to skill-rules.json
- ❌ Mix domain guidelines with project architecture
- ❌ Show only one layer without context of full flow
- ❌ Omit error handling and telemetry examples
- ❌ Use outdated patterns (e.g., anemic domain models)

## Skill vs Documentation

**Skills contain**: Reusable patterns, how-to guides, best practices

**Documentation contains**: System architecture, data flows, API references

Example:
- "How to create a domain entity" → **Skill** (backend-dev-guidelines)
- "How to structure use cases" → **Skill** (backend-dev-guidelines)
- "How to implement value objects" → **Skill** (backend-dev-guidelines)
- "How our authentication system works" → **Documentation**
- "How to write React components" → **Skill** (frontend-dev-guidelines)
- "How notifications flow through the system" → **Documentation**
- "When to use aggregates vs entities" → **Skill** (backend-dev-guidelines)
- "Our database schema design" → **Documentation**

## Troubleshooting

### Skills not activating?

1. Check hook installation: `ls -la .claude/hooks/`
2. Verify skill-rules.json syntax: `node -c hooks/skill-rules.json`
3. Check trigger patterns match your prompts
4. Ensure file paths match your project structure

### Too many skills activating?

1. Reduce number of keywords
2. Make intent patterns more specific
3. Adjust priority thresholds in globalSettings
4. Set maxSkillsPerActivation to lower number

### Skills activating but Claude not using them?

1. Check skill file is in ~/.claude/skills/
2. Verify skill metadata is correct
3. Make sure skill content is clear and actionable
4. Try explicitly mentioning the skill in your prompt

## Token Efficiency

Following Anthropic's progressive disclosure pattern improved token efficiency by 40-60%:

**Before** (monolithic skills):
- frontend-dev-guidelines: 1,500 lines loaded every time
- backend-dev-guidelines: 1,200 lines loaded every time
- Total: ~2,700 lines loaded even for simple queries

**After** (main file + resources):
- frontend-dev-guidelines: 398 lines main + resources on demand
- backend-dev-guidelines: 304 lines main + resources on demand
- Total: ~700 lines initially, resources loaded only when needed

## Example Workflow

1. **You type**: "Create a new user registration feature with email validation"

2. **UserPromptSubmit hook runs**:
   - Detects keywords: "user", "registration", "validation"
   - Matches intent: "(create|add).*?(feature|endpoint)"
   - Injects: "🎯 SKILL ACTIVATION CHECK - Use backend-dev-guidelines skill"

3. **Claude sees**:
   ```
   🎯 SKILL ACTIVATION CHECK

   Based on your request, the following skill(s) may be relevant:
   - backend-dev-guidelines: DDD & Clean Architecture patterns

   [Your original prompt]
   ```

4. **Claude loads the skill** and follows DDD patterns:
   - Creates domain entities with factory methods
   - Defines value objects (Email)
   - Implements use case for orchestration
   - Uses Zod for request validation
   - Adds telemetry spans
   - Reports errors with context

5. **Stop hook runs** after Claude finishes:
   - Detects domain/application layer edits
   - Shows error handling and telemetry reminder
   - Claude self-checks DDD implementation

## Resources

- [Anthropic Skills Documentation](https://docs.anthropic.com/claude-code/skills)
- [Anthropic Skills Best Practices](https://docs.anthropic.com/claude-code/skills/best-practices)
- [Example Skills Repository](https://github.com/anthropics/claude-code-skill-library)

## Next Steps

1. Install the hooks system (see [../hooks/README.md](../hooks/README.md))
2. Create your first domain skill for your most common development tasks
3. Add trigger patterns to skill-rules.json
4. Test the auto-activation with a simple prompt
5. Iterate and refine based on results
