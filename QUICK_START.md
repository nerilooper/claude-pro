# Claude Code Pro Setup - Quick Start Guide

**Get up and running in 15 minutes**

## Prerequisites

- [ ] Claude Code installed and working
- [ ] Node.js 18+ installed
- [ ] A project you want to use this with

## Step 1: Install Skills (5 minutes)

### 1.1 Copy skill files to Claude Code directory

```bash
# Copy all skills
cp ~/Developer/claude-pro/skills/*.md ~/.claude/skills/

# Copy skill-rules.json
cp ~/Developer/claude-pro/skills/skill-rules.json ~/.claude/skills/
```

### 1.2 Customize skill-rules.json for your project

Edit `~/.claude/skills/skill-rules.json`:

```json
{
  "skills": {
    "backend-dev-guidelines": {
      "fileTriggers": {
        "pathPatterns": [
          "**/YOUR_BACKEND_FOLDER/**/*.ts"  // Change this
        ]
      }
    },
    "frontend-dev-guidelines": {
      "fileTriggers": {
        "pathPatterns": [
          "**/YOUR_FRONTEND_FOLDER/**/*.tsx"  // Change this
        ]
      }
    }
  }
}
```

**Test it**: Type a prompt with "backend" or "controller" and see if you get a skill activation message.

## Step 2: Install Hooks (5 minutes)

### 2.1 Copy hooks to your project

```bash
# Navigate to your project
cd /path/to/your/project

# Create hooks directory if it doesn't exist
mkdir -p .claude/hooks

# Copy all hooks
cp ~/Developer/claude-pro/hooks/*.ts .claude/hooks/
cp ~/Developer/claude-pro/hooks/tsconfig.json .claude/hooks/
cp ~/Developer/claude-pro/hooks/skill-rules.json .claude/hooks/
```

### 2.2 Install dependencies

```bash
cd .claude/hooks
npm init -y
npm install --save-dev typescript @types/node
```

### 2.3 Configure for your project

Edit `.claude/hooks/post-tool-use.hook.ts`:

Update the `determineRepo` function to match your project structure:

```typescript
const repoPatterns = [
  { pattern: /^.*\/YOUR_BACKEND_FOLDER\//, name: 'backend' },
  { pattern: /^.*\/YOUR_FRONTEND_FOLDER\//, name: 'frontend' },
  // Add more patterns for your repos
];
```

Edit `.claude/hooks/stop.hook.ts`:

Update the `REPO_CONFIGS` object:

```typescript
const REPO_CONFIGS: Record<string, RepoConfig> = {
  backend: {
    buildCommand: 'npm run build',  // Your build command
    path: './path/to/backend',      // Path from project root
    errorThreshold: 5,
  },
  frontend: {
    buildCommand: 'npm run build',
    path: './path/to/frontend',
    errorThreshold: 5,
  },
};
```

**Test it**: Have Claude edit a file and check if you see build output after the response.

## Step 3: Set Up Dev Docs (2 minutes)

### 3.1 Create dev docs directory

```bash
# In your project root
mkdir -p dev/active
mkdir -p dev/completed
mkdir -p dev/templates
```

### 3.2 Copy templates

```bash
cp ~/Developer/claude-pro/dev-docs/templates/*.md dev/templates/
```

**Test it**: Ask Claude to create dev docs for a feature using the templates.

## Step 4: Add to CLAUDE.md (3 minutes)

Add this section to your project's `CLAUDE.md` (or `/.claude/CLAUDE.md`):

```markdown
## Dev Docs Workflow

### Starting Large Tasks

When exiting plan mode with an accepted plan:

1. **Create Task Directory**:
   \`\`\`bash
   mkdir -p ~/git/project/dev/active/[task-name]/
   \`\`\`

2. **Create Documents**:
   - `[task-name]-plan.md` - The approved plan
   - `[task-name]-context.md` - Key files, decisions
   - `[task-name]-tasks.md` - Checklist of work

3. **Update Regularly**: Mark tasks complete immediately

### Continuing Tasks

- Check `/dev/active/` for existing tasks
- Read all three files before proceeding
- Update "Last Updated" timestamps

## Skills

This project uses auto-activating skills:
- `backend-dev-guidelines` - Backend patterns
- `frontend-dev-guidelines` - Frontend patterns
- `database-verification` - Database safety

Skills automatically activate based on your prompts and files being edited.

## Hooks

Quality control hooks run automatically:
- **UserPromptSubmit**: Auto-activates relevant skills
- **Stop**: Runs builds and checks for errors
- **PostToolUse**: Tracks file edits

All errors are caught immediately - nothing left behind.
```

## Verification

Run through this checklist to make sure everything works:

### Skills Test
- [ ] Type a prompt with "backend" - see skill activation message?
- [ ] Type a prompt with "frontend" - see skill activation message?
- [ ] Edit a backend file - does backend skill activate?

### Hooks Test
- [ ] Have Claude edit a file
- [ ] Check if edit was logged (`.claude/hooks/edit-logs.json`)
- [ ] Check if build ran after Claude finished
- [ ] Verify no TypeScript errors were left behind

### Dev Docs Test
- [ ] Ask Claude to create dev docs for a small feature
- [ ] Verify all three files are created
- [ ] Check that files have proper structure

## What to Expect

### Immediate Benefits

1. **Skills will auto-activate** when you work on relevant code
2. **Builds will run automatically** after Claude edits files
3. **Errors will be caught immediately** - nothing slips through
4. **Consistent code patterns** enforced by skills

### Within First Week

1. **Fewer context loss issues** thanks to dev docs
2. **Faster context switches** - just say "continue"
3. **Better code quality** from automatic reviews
4. **More confidence** in Claude's output

## Optional: Install Agents & Slash Commands

### Agents (Optional, 5 minutes)

```bash
# Copy to project
cp ~/Developer/claude-pro/agents/*.agent.md .claude/agents/
```

Test: `@strategic-plan-architect Create a plan for user management`

### Slash Commands (Optional, 5 minutes)

```bash
# Copy to project
cp ~/Developer/claude-pro/slash-commands/*.md .claude/commands/
```

Test: `/dev-docs` to create development documentation

## Customization Tips

### Start Small
Don't try to use everything at once. Start with:
1. Skills (biggest impact)
2. Stop hook (catches errors)
3. Dev docs (prevents context loss)

Then add:
4. Other hooks
5. Agents
6. Slash commands

### Iterate Based on Your Workflow
- Track what's helping vs. what's noise
- Disable hooks/skills that don't fit your project
- Create custom skills for your specific patterns
- Build agents for tasks you do repeatedly

## Common Issues

### Skills not activating?
1. Check `~/.claude/skills/skill-rules.json` exists
2. Verify path patterns match your project structure
3. Make sure skill `.md` files are in `~/.claude/skills/`

### Hooks not running?
1. Verify hooks are in `.claude/hooks/` (in your project)
2. Check `npm install` was run in `.claude/hooks/`
3. Look for TypeScript compile errors
4. Check hook file permissions

### Build not running automatically?
1. Verify `stop.hook.ts` has correct build commands
2. Check repo paths are correct
3. Ensure build commands work manually

## Getting Help

### Debug Mode
Add logging to hooks:
```typescript
console.error('[DEBUG] My debug message');
```

View in Claude Code's developer console.

### Check Files
- Skills: `ls ~/.claude/skills/`
- Hooks: `ls .claude/hooks/`
- Dev docs: `ls dev/active/`

### Read the Docs
- [Skills Setup Guide](skills/README.md)
- [Hooks System Guide](hooks/README.md)
- [Dev Docs Workflow](dev-docs/README.md)
- [Agents Guide](agents/README.md)

## Next Steps

Once you're comfortable with the basics:

1. **Create custom skills** for your specific patterns
2. **Build specialized agents** for repeated tasks
3. **Add slash commands** for common workflows
4. **Set up PM2** for better backend debugging (if applicable)
5. **Share with your team** and get feedback

## The Philosophy

Remember the core principles:

1. **Context is Everything** - Skills and dev docs ensure Claude always has the right context
2. **Automation Over Memory** - Hooks automate quality checks instead of relying on Claude to remember
3. **Separation of Concerns** - Skills for patterns, docs for architecture, agents for specialized tasks

This system won't make Claude perfect, but it will make it **consistently good** and save you from the frustration of context loss and missed errors.

## Success Metrics

After a week, you should notice:
- ✅ Fewer "Claude forgot what we were doing" moments
- ✅ More consistent code quality
- ✅ Zero TypeScript errors slipping through
- ✅ Less time spent re-explaining context
- ✅ Faster feature implementation

If you're not seeing these benefits, revisit the setup and make sure everything is configured correctly.

---

**Ready to start?** Begin with Step 1 and work your way through. You'll be up and running in 15 minutes!
