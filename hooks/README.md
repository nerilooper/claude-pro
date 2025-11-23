# Hooks System Guide

## Overview

The hooks system automates quality control and skill activation in Claude Code. This is the **secret sauce** that makes skills actually work and ensures zero errors are left behind.

## Hook Types

Claude Code supports four types of hooks:

1. **UserPromptSubmit** - Runs BEFORE Claude sees your message
2. **PostToolUse** - Runs AFTER each tool use (Edit, Write, Bash, etc.)
3. **Stop** - Runs AFTER Claude finishes responding
4. **ContextLimitApproaching** - Runs when context is getting full

## Our Hooks

### 1. UserPromptSubmit Hook (Auto Skill Activation)

**File**: `user-prompt-submit.hook.ts`

**Purpose**: Analyzes your prompt and auto-activates relevant skills BEFORE Claude reads your message.

**How it works**:
```
You type: "Create a new API endpoint for user preferences"
     ↓
Hook analyzes:
  - Keywords: "API", "endpoint" → backend-dev-guidelines
  - Intent: "(create|add).*?endpoint" → backend-dev-guidelines
     ↓
Hook injects:
  "🎯 SKILL ACTIVATION CHECK
   Based on your request, the following skill(s) may be relevant:
   - backend-dev-guidelines: Backend development patterns

   [Your original prompt]"
     ↓
Claude sees the skill reminder and loads backend-dev-guidelines
```

**Configuration**: `skill-rules.json`

**Triggers on**:
- Keyword matches in prompt
- Intent pattern matches (regex)
- File path patterns
- Content patterns in files

**Example output**:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 SKILL ACTIVATION CHECK
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Based on your request, the following skill(s) may be relevant:

📚 backend-dev-guidelines (HIGH PRIORITY)
   Backend development patterns: Routes → Controllers → Services

💡 database-verification (CRITICAL PRIORITY)
   Prevents database schema errors

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 2. PostToolUse Hook (Edit Tracker)

**File**: `post-tool-use.hook.ts`

**Purpose**: Tracks which files were edited and in which repos.

**How it works**:
```
Claude uses Edit tool on: backend/src/controllers/UserController.ts
     ↓
Hook logs:
  {
    file: "backend/src/controllers/UserController.ts",
    repo: "backend",
    timestamp: "2025-01-18T10:30:00Z"
  }
     ↓
Stop hook reads this log to know which repos need building
```

**Logs to**: `.claude/hooks/edit-logs.json`

**Used by**: Stop hook to determine which build scripts to run

### 3. Stop Hook (Quality Control)

**File**: `stop.hook.ts`

**Purpose**: Runs quality checks after Claude finishes responding.

**Three sub-checks**:

#### A. Build Checker
Runs build scripts on modified repos to catch TypeScript errors.

```
Claude finishes responding
     ↓
Hook reads edit logs
  - backend/src/controllers/UserController.ts was edited
  - backend/src/services/UserService.ts was edited
     ↓
Hook runs: cd backend && npm run build
     ↓
Output has errors?
  - < 5 errors → Show to Claude to fix
  - ≥ 5 errors → Recommend auto-error-resolver agent
     ↓
No errors? All good, continue
```

#### B. Error Handling Reminder
Gentle reminder about error handling best practices.

```
Claude edited backend controller
     ↓
Hook detects:
  - File contains try-catch blocks
  - File contains database operations
  - File is a controller
     ↓
Hook shows reminder:
  "📋 ERROR HANDLING SELF-CHECK

   ⚠️  Backend Changes Detected

   ❓ Did you add Sentry.captureException() in catch blocks?
   ❓ Are Prisma operations wrapped in error handling?"
     ↓
Claude self-checks and confirms or fixes
```

**Detects risky patterns**:
- `try`/`catch` blocks
- `async`/`await` operations
- `prisma.` database calls
- Controller/Service files
- API routes

**Non-blocking**: Just shows a reminder, doesn't stop execution

#### C. ~~Prettier Formatter~~ [DEPRECATED]

**⚠️ This hook is no longer recommended** due to high token cost from system-reminders showing file diffs. Consider running Prettier manually instead.

### 4. ContextLimitApproaching Hook

**File**: `context-limit-approaching.hook.ts`

**Purpose**: Reminds you to update dev docs before compacting.

**How it works**:
```
Context usage: 85%
     ↓
Hook shows reminder:
  "⚠️ Context limit approaching!

   Consider running /update-dev-docs to save progress
   before compacting the conversation."
```

## Installation

### Step 1: Copy Hooks to Project

```bash
# Copy to your project's .claude/hooks directory
cp -r ~/Developer/claude-pro/hooks/*.ts /path/to/your/project/.claude/hooks/

# Or create symlinks
ln -s ~/Developer/claude-pro/hooks/*.ts /path/to/your/project/.claude/hooks/
```

### Step 2: Install Dependencies

```bash
cd /path/to/your/project/.claude/hooks
npm init -y
npm install --save-dev typescript @types/node
```

### Step 3: Create tsconfig.json

```bash
cp ~/Developer/claude-pro/hooks/tsconfig.json /path/to/your/project/.claude/hooks/
```

### Step 4: Configure for Your Project

Edit `skill-rules.json` to match your project structure:

```json
{
  "skills": {
    "backend-dev-guidelines": {
      "fileTriggers": {
        "pathPatterns": [
          "**/your-backend-folder/**/*.ts"  // Update this
        ]
      }
    }
  }
}
```

### Step 5: Configure Build Scripts

Edit `stop.hook.ts` to match your build commands:

```typescript
const repoConfig = {
  'backend': {
    buildCommand: 'npm run build',  // Your build command
    path: './backend'               // Path to repo
  },
  'frontend': {
    buildCommand: 'npm run build',
    path: './frontend'
  }
};
```

## Testing Hooks

### Test UserPromptSubmit Hook

1. Type a prompt with keywords from skill-rules.json
2. You should see skill activation message before Claude responds
3. If not, check:
   - Hook file is in `.claude/hooks/`
   - skill-rules.json is valid JSON
   - Keywords match your prompt

### Test Stop Hook

1. Have Claude edit a file
2. Wait for response to complete
3. You should see build output
4. If not, check:
   - Build command is correct in stop.hook.ts
   - Edit logs are being written to edit-logs.json

### Debug Mode

Add logging to hooks:

```typescript
console.error('[DEBUG] User prompt:', userPrompt);
console.error('[DEBUG] Matched skills:', matchedSkills);
```

View logs in Claude Code's developer console.

## Hook Architecture

```
User types prompt
     ↓
UserPromptSubmit hook runs
  - Analyzes prompt
  - Checks skill-rules.json
  - Injects skill activation message
     ↓
Claude sees prompt + skill reminder
     ↓
Claude uses Edit tool
     ↓
PostToolUse hook runs
  - Logs edited file
  - Logs repo and timestamp
     ↓
Claude finishes response
     ↓
Stop hook runs
  - Reads edit logs
  - Runs builds on affected repos
  - Shows error handling reminder
  - Displays any errors to Claude
     ↓
Claude fixes errors if any
```

## Configuration Reference

### skill-rules.json

```json
{
  "skills": {
    "skill-name": {
      "type": "domain" | "guardrail" | "meta",
      "enforcement": "suggest" | "block",
      "priority": "critical" | "high" | "medium" | "low",
      "description": "Brief description",

      "promptTriggers": {
        "keywords": ["keyword1", "keyword2"],
        "intentPatterns": ["regex1", "regex2"]
      },

      "fileTriggers": {
        "pathPatterns": ["glob1", "glob2"],
        "contentPatterns": ["regex1", "regex2"]
      }
    }
  },

  "globalSettings": {
    "maxSkillsPerActivation": 3,
    "priorityThresholds": {
      "critical": 1.0,
      "high": 0.8,
      "medium": 0.5,
      "low": 0.3
    }
  }
}
```

### Trigger Types

**Keywords**: Exact word matches (case-insensitive)
```json
"keywords": ["backend", "controller", "API"]
```

**Intent Patterns**: Regex to detect intent
```json
"intentPatterns": [
  "(create|add|build).*?(route|endpoint)",
  "(how to|best practice).*?backend"
]
```

**Path Patterns**: Glob patterns for file paths
```json
"pathPatterns": [
  "**/backend/**/*.ts",
  "**/controllers/**/*.ts"
]
```

**Content Patterns**: Regex for file content
```json
"contentPatterns": [
  "router\\.",
  "export.*Controller"
]
```

## Customization

### Add New Skill Trigger

1. Edit `skill-rules.json`:
```json
{
  "my-new-skill": {
    "type": "domain",
    "enforcement": "suggest",
    "priority": "high",
    "promptTriggers": {
      "keywords": ["my-keyword"],
      "intentPatterns": ["my-pattern"]
    }
  }
}
```

2. Create skill file at `~/.claude/skills/my-new-skill.md`

3. Test by typing a prompt with "my-keyword"

### Change Build Commands

Edit `stop.hook.ts`:

```typescript
const repoConfig = {
  'my-repo': {
    buildCommand: 'pnpm build',  // Your command
    path: './my-repo',
    errorThreshold: 5
  }
};
```

### Adjust Error Threshold

In `stop.hook.ts`:

```typescript
const ERROR_THRESHOLD = 10;  // Change from 5 to 10
```

Now will only recommend agent if ≥ 10 errors.

### Disable Specific Hook

Rename the file:

```bash
mv stop.hook.ts stop.hook.ts.disabled
```

Or add early return:

```typescript
export default async function stopHook() {
  return;  // Disabled

  // Rest of hook...
}
```

## Troubleshooting

### Skills Not Activating

**Check**: Hook file exists
```bash
ls -la .claude/hooks/user-prompt-submit.hook.ts
```

**Check**: skill-rules.json is valid
```bash
node -c .claude/hooks/skill-rules.json
```

**Check**: Keywords match your prompt
```json
"keywords": ["backend"]  // Will match "create backend API"
```

**Check**: Skill file exists
```bash
ls -la ~/.claude/skills/backend-dev-guidelines.md
```

### Build Not Running

**Check**: Edit logs are being created
```bash
cat .claude/hooks/edit-logs.json
```

**Check**: Build command is correct
```typescript
buildCommand: 'npm run build'  // Does this work manually?
```

**Check**: Path is correct
```typescript
path: './backend'  // Does this directory exist?
```

### Too Many Skills Activating

**Reduce**: maxSkillsPerActivation
```json
"maxSkillsPerActivation": 2  // Down from 3
```

**Make keywords more specific**:
```json
// Before: Too broad
"keywords": ["user", "data"]

// After: More specific
"keywords": ["user-authentication", "user-service"]
```

**Increase priority thresholds**:
```json
"priorityThresholds": {
  "high": 0.9  // Up from 0.8
}
```

## Performance

### Token Usage

**UserPromptSubmit hook**: +100-200 tokens per activation
- Minimal impact, provides huge value

**Stop hook**: +500-1000 tokens per build
- Only runs when needed
- Catches errors immediately, saving time

**~~Prettier hook~~**: **DEPRECATED** - Can use 10k+ tokens per file
- Not worth the cost
- Run Prettier manually instead

### Optimization Tips

1. **Be selective with skills**: Don't create too many
2. **Use specific triggers**: Avoid activating on every prompt
3. **Limit file triggers**: Only critical file patterns
4. **Disable unused hooks**: Rename to `.disabled`

## Best Practices

### DO:
- ✅ Keep skill-rules.json triggers specific
- ✅ Test hooks after changes
- ✅ Use error handling in hook code
- ✅ Log to stderr for debugging (not stdout)
- ✅ Make hooks fail gracefully

### DON'T:
- ❌ Activate too many skills at once
- ❌ Run expensive operations in hooks
- ❌ Block on network requests
- ❌ Modify files from hooks
- ❌ ~~Use Prettier hook~~ (deprecated)

## Examples

See [../examples/hooks/](../examples/hooks/) for complete working examples.

## Resources

- [Claude Code Hooks Documentation](https://docs.anthropic.com/claude-code/hooks)
- [TypeScript Hooks Guide](https://docs.anthropic.com/claude-code/hooks/typescript)
- [Hooks Best Practices](https://docs.anthropic.com/claude-code/hooks/best-practices)

## Next Steps

1. Install hooks in your project
2. Configure skill-rules.json for your stack
3. Test with a simple prompt
4. Iterate and refine triggers
5. Add custom build configurations
