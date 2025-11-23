# Claude Code Pro Setup

This repository contains a comprehensive Claude Code workflow system based on 6 months of intensive use managing a 300k+ LOC project.

## 📁 Directory Structure

```
claude-pro/
├── skills/              # Auto-activating skill files
├── hooks/              # TypeScript hooks for automation
├── dev-docs/           # Development documentation templates
├── agents/             # Specialized agent configurations
├── slash-commands/     # Custom slash command prompts
├── docs/               # Setup guides and explanations
└── examples/           # Example configurations
```

## 🎯 Core Concepts

### 1. Skills Auto-Activation System
Skills are automatically activated based on:
- **Keywords** in your prompts
- **File paths** you're editing
- **Content patterns** in files
- **Intent patterns** detected in your requests

### 2. Dev Docs Workflow
Prevents Claude from "losing the plot" by maintaining:
- `*-plan.md` - The approved implementation plan
- `*-context.md` - Key files, decisions, and current state
- `*-tasks.md` - Checklist of work items

### 3. Hooks System (#NoMessLeftBehind)
Automated quality control through hooks:
- **UserPromptSubmit** - Auto-activates relevant skills before Claude sees your message
- **Stop Event** - Runs builds, checks for errors, reminds about best practices
- **PostToolUse** - Tracks file edits, runs formatters

### 4. Specialized Agents
Pre-configured agents for specific tasks:
- Code review and architecture analysis
- Strategic planning and refactoring
- Testing and debugging
- Documentation generation

## 🚀 Quick Start

### Step 1: Install Skills
Copy skills from `skills/` to your Claude Code skills directory:
```bash
# macOS/Linux
cp -r skills/* ~/.claude/skills/

# Or create symlinks for easier updates
ln -s ~/Developer/claude-pro/skills/* ~/.claude/skills/
```

### Step 2: Install Hooks
Copy hooks from `hooks/` to your project's `.claude/hooks/` directory:
```bash
cp -r hooks/* /path/to/your/project/.claude/hooks/
```

### Step 3: Configure Skill Rules
Edit `hooks/skill-rules.json` to match your project's structure and needs.

### Step 4: Set Up Dev Docs
Create a `dev/active/` directory in your project:
```bash
mkdir -p ~/git/yourproject/dev/active/
```

### Step 5: Install Agents
Copy agent configs to `.claude/agents/`:
```bash
cp -r agents/* /path/to/your/project/.claude/agents/
```

### Step 6: Add Slash Commands
Copy commands to `.claude/commands/`:
```bash
cp -r slash-commands/* /path/to/your/project/.claude/commands/
```

## 📚 Documentation

- [Skills Setup Guide](docs/SKILLS_SETUP.md) - Detailed skill configuration
- [Hooks Explained](docs/HOOKS_EXPLAINED.md) - How each hook works
- [Dev Docs Workflow](docs/DEV_DOCS_WORKFLOW.md) - Task management system
- [Agents Guide](docs/AGENTS_GUIDE.md) - Creating and using specialized agents
- [Best Practices](docs/BEST_PRACTICES.md) - Tips for getting the most out of this system

## 🛠️ Requirements

- Claude Code (latest version)
- Node.js 18+ (for hooks)
- TypeScript (for hook development)
- PM2 (optional, for backend service management)

## 💡 Key Insights

### Quality and Consistency
> "Sometimes the randomness just doesn't go your way, and you get an output that's legitimately poor quality through no fault of your own. Other times, it's about how the prompt is structured."

**Solution**: Use skills + hooks to maintain consistent context and patterns.

### Planning is King
> "If you aren't at a minimum using planning mode before asking Claude to implement something, you're gonna have a bad time."

**Solution**: Use the strategic-plan-architect agent and dev docs system.

### No Mess Left Behind
> "Since implementing this system, I've not had a single instance where Claude has left errors in the code for me to find later."

**Solution**: Stop hook automatically runs builds and catches TypeScript errors.

## 🎓 Philosophy

This system is built on three principles:

1. **Context is Everything** - Skills and dev docs ensure Claude always has the right context
2. **Automation Over Memory** - Hooks automate quality checks instead of relying on Claude to remember
3. **Separation of Concerns** - Skills for patterns, docs for architecture, agents for specialized tasks

## 📊 Results

After 6 months of use:
- ✅ Solo rewrote 300k LOC
- ✅ Consistent code quality across entire codebase
- ✅ Zero TypeScript errors left behind
- ✅ Automated quality checks and best practice enforcement
- ✅ 40-60% token efficiency improvement

## 🤝 Contributing

This is a personal workflow system shared for inspiration. Feel free to:
- Adapt it to your needs
- Share improvements
- Ask questions

## 📝 License

MIT - Use freely, adapt as needed

## 🙏 Credits

Based on 6 months of intensive Claude Code use by a software engineer managing a large-scale refactor project. Shared to help others improve their AI-assisted development workflows.

---

**Remember**: This system works for one person's specific use case. Take what's useful, adapt to your needs, and iterate constantly.
