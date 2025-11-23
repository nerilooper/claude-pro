# Slash Commands Guide

## What Are Slash Commands?

Slash commands are shortcuts that expand into full prompts. Instead of typing out detailed instructions every time, you can type `/command` and Claude will execute a pre-defined prompt.

## Available Commands

### Development Workflow

#### `/dev-docs`
Creates comprehensive development documentation (plan, context, tasks).

**Usage**: `/dev-docs`

**When to use**: At the start of any feature or large task

**What it does**:
- Analyzes your feature request
- Researches the codebase
- Creates strategic implementation plan
- Generates all three dev doc files

**Output**: Three files in `dev/active/[feature-name]/`

---

#### `/update-dev-docs`
Updates development documentation before compacting conversation.

**Usage**: `/update-dev-docs`

**When to use**: Before running low on context / before compacting

**What it does**:
- Marks completed tasks
- Updates context with current state
- Adds next steps
- Saves important decisions

**Output**: Updated dev doc files

---

### Code Quality

#### `/code-review`
Performs architectural code review of recent changes.

**Usage**: `/code-review`

**When to use**: After implementing a feature, before committing

**What it does**:
- Reviews recent file changes
- Checks adherence to best practices
- Identifies potential issues
- Suggests improvements

**Output**: Code review report with issues and recommendations

---

#### `/build-and-fix`
Runs builds on all modified repos and fixes any errors found.

**Usage**: `/build-and-fix`

**When to use**: Before committing, when you want to ensure no errors

**What it does**:
- Identifies which repos were modified
- Runs build scripts
- Analyzes errors
- Fixes all TypeScript/build errors

**Output**: Fixed code with zero build errors

---

## Creating Custom Slash Commands

### Step 1: Create the Command File

Create a new `.md` file in `.claude/commands/`:

```bash
touch .claude/commands/my-command.md
```

### Step 2: Write the Prompt

The file content becomes the prompt that executes when you type `/my-command`:

```markdown
# Slash Command: /my-command

Brief description of what this command does.

## What to do:

1. First step
2. Second step
3. Third step

## Output Format:

Describe how the output should be structured.

## Notes:

Any important notes or considerations.
```

### Step 3: Test It

Type `/my-command` in Claude Code and see if it works as expected.

### Step 4: Iterate

Refine the prompt based on results.

## Best Practices for Slash Commands

### DO:
- ✅ Be very specific in instructions
- ✅ Include output format template
- ✅ Break down steps clearly
- ✅ Add examples if helpful
- ✅ Keep focused on single purpose
- ✅ Use descriptive names

### DON'T:
- ❌ Make commands too general-purpose
- ❌ Write vague instructions
- ❌ Forget to specify output format
- ❌ Make command names too long
- ❌ Duplicate functionality of existing commands

## Example: Creating a Test Command

Let's create a command that generates unit tests:

**File**: `.claude/commands/generate-tests.md`

```markdown
# Slash Command: /generate-tests

Generate comprehensive unit tests for a file or component.

## What to do:

1. Ask which file needs tests if not specified
2. Read the target file
3. Identify:
   - Functions/methods to test
   - Edge cases to cover
   - Dependencies to mock
   - Expected behaviors

4. Generate test file with:
   - Descriptive test names
   - Arrange-Act-Assert pattern
   - Edge case coverage
   - Proper mocking of dependencies
   - TypeScript types

5. Follow project's testing patterns:
   - Use existing test helpers
   - Match naming convention (.test.ts or .spec.ts)
   - Use project's testing framework (Jest, Vitest, etc.)

## Output Format:

Create the test file and provide a summary:

\`\`\`markdown
✅ Tests created for [filename]

📄 Test file: [path/to/test/file]

## Coverage:
- X functions tested
- X edge cases covered
- X% code coverage estimated

## Test Structure:
- describe block for main component/module
- X test cases
- Proper setup/teardown
- Mocked dependencies: [list]

Run tests with: [command]
\`\`\`

## Notes:

- Match existing test patterns in the project
- Don't test implementation details, test behavior
- Include both happy path and error scenarios
- Mock external dependencies
```

**Usage**: `/generate-tests src/services/UserService.ts`

## Command Composition

You can chain commands together for complex workflows:

```
Let's implement a new feature end-to-end:

1. /dev-docs - Create planning documents
2. [implement the feature]
3. /generate-tests - Create test coverage
4. /code-review - Review the implementation
5. /build-and-fix - Ensure no errors
```

## Command vs Agent vs Skill

### Use a Slash Command when:
- Repeated workflow with specific steps
- Want to quickly trigger a specific task
- Process follows same pattern every time

### Use an Agent when:
- Task needs complete autonomy
- Want specialized expertise
- Need isolated context
- Can run in parallel with other work

### Use a Skill when:
- Want patterns/guidelines always available
- Need reference documentation
- Want auto-activation based on context

## Installation

### Copy to Project

```bash
# Copy all slash commands
cp ~/Developer/claude-pro/slash-commands/*.md .claude/commands/

# Or copy specific commands
cp ~/Developer/claude-pro/slash-commands/dev-docs.md .claude/commands/
```

### Verify Installation

```bash
ls .claude/commands/
```

You should see your `.md` files.

### Test

Type `/` in Claude Code and you should see your commands in the autocomplete.

## Troubleshooting

### Command not showing up?
1. Check file is in `.claude/commands/`
2. Verify file has `.md` extension
3. Restart Claude Code

### Command not working as expected?
1. Review the prompt for clarity
2. Add more specific instructions
3. Include output format template
4. Test with different inputs

### Command too slow?
1. Simplify the instructions
2. Remove unnecessary research steps
3. Consider using an agent instead

## Common Patterns

### Research → Action → Report

```markdown
## What to do:

1. Research [what to research]
2. Analyze [what to analyze]
3. Take action: [what to do]
4. Report results in structured format
```

### Validate → Execute → Verify

```markdown
## What to do:

1. Validate [prerequisites]
2. Execute [main action]
3. Verify [expected outcome]
4. Report success or issues
```

### Gather → Process → Output

```markdown
## What to do:

1. Gather information from [sources]
2. Process and analyze
3. Generate [output type]
4. Save to [location]
```

## Next Steps

1. Try the existing slash commands
2. Identify repeated workflows in your process
3. Create a custom command for a common task
4. Share useful commands with your team

## Resources

- [Claude Code Slash Commands Docs](https://docs.anthropic.com/claude-code/slash-commands)
- [Example Commands Repository](../examples/slash-commands/)
