# Specialized Agents Guide

## Overview

Specialized agents are pre-configured subagents with specific roles and instructions. They're like having a team of experts, each focused on one thing and doing it really well.

## Why Use Agents?

**Without specialized agents**:
- Main Claude instance tries to do everything
- Context gets mixed between planning, coding, reviewing
- Quality can vary based on what Claude is focused on

**With specialized agents**:
- Each agent has one specific job
- Clear instructions optimized for that job
- Consistent, high-quality output for specific tasks
- Parallel execution when possible

## Available Agents

### Planning & Strategy

#### strategic-plan-architect
Creates comprehensive implementation plans with phases, tasks, risks, and timelines.

**When to use**: Before starting any feature or large task
**What it returns**: Complete plan with all three dev doc files
**Prompt**: "Create a strategic plan for [feature description]"

#### plan-reviewer
Reviews implementation plans before you start coding.

**When to use**: After creating a plan, before accepting it
**What it returns**: Analysis of plan quality, gaps, improvements
**Prompt**: "Review this plan: [plan content]"

#### refactor-planner
Creates systematic refactoring plans.

**When to use**: Before large refactoring efforts
**What it returns**: Phased refactoring plan with risk mitigation
**Prompt**: "Create a refactoring plan for [description]"

### Quality Control

#### code-architecture-reviewer
Reviews code changes for adherence to best practices and architectural patterns.

**When to use**: After implementing features, before committing
**What it returns**: Detailed code review with issues and recommendations
**Prompt**: "Review the changes in [file paths or recent commits]"

#### build-error-resolver
Systematically fixes TypeScript/build errors.

**When to use**: When you have 5+ build errors
**What it returns**: Fixed code with all errors resolved
**Prompt**: "Fix build errors" (reads build output automatically)

### Testing & Debugging

#### auth-route-tester
Tests authenticated backend routes.

**When to use**: After creating/modifying authenticated endpoints
**What it returns**: Test results with request/response details
**Prompt**: "Test the route [route path]"

#### auth-route-debugger
Debugs 401/403 authentication errors.

**When to use**: When routes return authentication errors
**What it returns**: Root cause analysis and fixes
**Prompt**: "Debug auth error on [route path]"

#### frontend-error-fixer
Diagnoses and fixes frontend errors.

**When to use**: When frontend has runtime errors
**What it returns**: Root cause and fixed code
**Prompt**: "Fix the error: [error message]"

### Specialized Tasks

#### frontend-ux-designer
Fixes styling and UX issues.

**When to use**: For UI polish and improvements
**What it returns**: Improved components with better UX
**Prompt**: "Improve the UX of [component name]"

#### documentation-architect
Creates or updates comprehensive documentation.

**When to use**: When you need docs created or updated
**What it returns**: Well-structured documentation
**Prompt**: "Document [feature/API/system]"

#### web-research-specialist
Researches solutions and best practices on the web.

**When to use**: When you need external information
**What it returns**: Research findings with sources
**Prompt**: "Research [topic]"

## Agent Configuration Structure

Each agent is defined in a `.agent.md` file:

```markdown
# Agent: [Name]

## Agent Metadata
- **Role**: [Primary role]
- **Specialization**: [What this agent is expert in]
- **Model**: sonnet | opus | haiku
- **Output Format**: [How agent should return results]

## Responsibilities
[What this agent does]

## Available Tools
[Which tools this agent can use]

## Instructions
[Detailed instructions for how the agent should work]

## Output Template
[Template for how agent should structure output]

## Examples
[Example inputs and outputs]
```

## Creating Custom Agents

### 1. Identify the Need

Ask yourself:
- Is this a task I do repeatedly?
- Could it benefit from specialized instructions?
- Would it work better in isolation from main context?

### 2. Define the Agent

Create a new `.agent.md` file:

```markdown
# Agent: My Custom Agent

## Agent Metadata
- **Role**: [What role this agent plays]
- **Specialization**: [What it specializes in]
- **Model**: haiku  # Use haiku for fast/cheap tasks
- **Output Format**: Structured report

## Responsibilities
- [Responsibility 1]
- [Responsibility 2]

## Available Tools
- Read
- Grep
- Bash
- [Only tools it needs]

## Instructions

You are a specialized agent for [purpose].

Your goal is to [main objective].

Follow this process:
1. [Step 1]
2. [Step 2]
3. [Step 3]

Important guidelines:
- [Guideline 1]
- [Guideline 2]

## Output Template

Return your findings in this format:

\`\`\`markdown
# [Title]

## Summary
[Brief summary]

## Details
[Detailed findings]

## Recommendations
- [Recommendation 1]
- [Recommendation 2]

## Next Steps
1. [Step 1]
2. [Step 2]
\`\`\`

## Examples

### Example 1
**Input**: [Example input]
**Output**: [Example output]
```

### 3. Test the Agent

```
@my-custom-agent [test prompt]
```

Review the output. Is it:
- Consistent?
- Following instructions?
- Providing value?

### 4. Iterate

Refine the instructions based on results.

## Best Practices

### DO:
- ✅ Give agents very specific roles
- ✅ Provide clear output templates
- ✅ Limit tools to only what's needed
- ✅ Include examples of good output
- ✅ Use haiku for simple/fast tasks
- ✅ Use sonnet for complex tasks
- ✅ Launch multiple agents in parallel when possible

### DON'T:
- ❌ Make agents too general-purpose
- ❌ Give vague instructions
- ❌ Expect agents to remember context between runs
- ❌ Use opus unless absolutely necessary (expensive)
- ❌ Launch agents for trivial tasks
- ❌ Forget to specify output format

## Parallel Agent Execution

You can run multiple agents at once:

```
Launch these agents in parallel:

@code-architecture-reviewer - Review recent changes
@build-error-resolver - Fix any build errors
@frontend-error-fixer - Check for runtime errors
```

Claude Code will execute all three simultaneously.

## Agent vs Main Instance

### Use an agent when:
- Task has very specific requirements
- You want consistent output format
- Task is independent from main context
- You want to try different approaches in parallel

### Use main instance when:
- Task requires back-and-forth conversation
- Task builds on previous context
- You need to make decisions during execution
- Task is simple and doesn't need specialization

## Common Patterns

### Review Pattern
1. Implement feature with main Claude
2. Launch `@code-architecture-reviewer` to review
3. Fix issues found
4. Launch `@build-error-resolver` if needed
5. Commit code

### Planning Pattern
1. Rough idea of what you want to build
2. Launch `@strategic-plan-architect` to create plan
3. Review plan yourself
4. Optionally launch `@plan-reviewer` for second opinion
5. Make adjustments
6. Accept plan and implement

### Debugging Pattern
1. Encounter error
2. Launch appropriate debugging agent:
   - `@auth-route-debugger` for auth errors
   - `@frontend-error-fixer` for frontend errors
   - `@build-error-resolver` for build errors
3. Agent provides root cause and fix
4. Apply fix
5. Verify

## Example Agent Definitions

See the `examples/` directory for complete agent definitions:
- `strategic-plan-architect.agent.md`
- `code-architecture-reviewer.agent.md`
- `build-error-resolver.agent.md`

## Integration with Skills

Agents can reference skills in their instructions:

```markdown
## Instructions

Before providing recommendations, review the backend-dev-guidelines skill
to ensure suggestions follow our established patterns.
```

This ensures agents follow the same standards as the main instance.

## Troubleshooting

### Agent not following instructions
- Make instructions more specific
- Add examples of good output
- Use numbered steps instead of paragraphs

### Agent output too verbose
- Specify concise output format
- Add length limits ("in 2-3 sentences")
- Use haiku model for simpler tasks

### Agent missing important context
- Include necessary context in agent prompt
- Reference specific files or docs
- Consider if task is better for main instance

## Next Steps

1. Review the example agents in `examples/`
2. Try using an existing agent
3. Create your first custom agent for a repeated task
4. Iterate based on results
