# Slash Command: /update-dev-docs

Update development documentation before compacting the conversation.

This command ensures all progress is saved to dev docs so you don't lose context when the conversation is compacted.

## What to do:

1. Find the active feature by checking `dev/active/` directory
2. Read all three current dev doc files:
   - `*-plan.md`
   - `*-context.md`
   - `*-tasks.md`

3. Update `*-tasks.md`:
   - Mark all completed tasks with [x]
   - Add any new tasks discovered during implementation
   - Update phase status (✅ 🚧 ⏳)
   - Update "Last Updated" timestamp

4. Update `*-context.md`:
   - Add any new key files discovered
   - Document important decisions made
   - Update "Current Status" section
   - Note where we left off
   - Add next steps
   - List any files currently being edited
   - Update "Last Updated" timestamp
   - Add any known issues or blockers discovered

5. Update `*-plan.md` ONLY if:
   - Requirements changed significantly
   - Major architectural decisions were made
   - Usually you should NOT modify the plan

## Output Format:

```markdown
✅ Dev docs updated

## Changes Made:

### tasks.md
- ✅ Marked 8 tasks as complete
- ➕ Added 3 new tasks discovered during implementation
- 📊 Progress: Phase 2 now 60% complete

### context.md
- ➕ Added 4 new key files to the list
- 📝 Documented decision about using Zustand for state
- 🎯 Updated current status: Working on Phase 2, Task 2.5
- ⏭️ Added next steps for when we continue

### plan.md
- No changes (plan remains unchanged)

## Current State:
Phase 2 in progress. Ready to compact conversation safely.

## To Continue Later:
Simply say "continue" and I'll read the updated dev docs.
```

## Notes:

- Be thorough - this is your safety net for context preservation
- Mark tasks complete IMMEDIATELY, don't wait
- Capture ALL important decisions in context.md
- Note exact task you're working on
- List files currently being edited
- Update both "Last Updated" timestamps
