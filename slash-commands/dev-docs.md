# Slash Command: /dev-docs

Create comprehensive development documentation for a feature or task.

This command creates all three dev doc files in one go:
- Strategic implementation plan
- Context document with key files and decisions
- Granular task checklist

## What to do:

1. Analyze the user's feature request thoroughly
2. Research the codebase to understand:
   - Existing architecture and patterns
   - Related features and files
   - Technology stack being used
   - Testing patterns in place

3. Create a strategic implementation plan following the plan template
4. Identify all key files that will be involved
5. Break down the plan into granular, actionable tasks

6. Create three files in `dev/active/[feature-name]/`:
   - `[feature-name]-plan.md` - Complete strategic plan
   - `[feature-name]-context.md` - Key files, decisions, current state
   - `[feature-name]-tasks.md` - Granular task checklist

7. Ensure the task list has:
   - Clear phases matching the plan
   - Specific, actionable tasks (not vague descriptions)
   - File paths where work will be done
   - Proper checkboxes for tracking

8. In the context file, include:
   - All key files that will be modified or created
   - Brief description of what each file does
   - Current state of the feature
   - Important architectural decisions

## Output Format:

After creating the files, provide a summary:

```markdown
✅ Dev docs created for [feature-name]

📁 Location: dev/active/[feature-name]/

📄 Files created:
- [feature-name]-plan.md (X lines)
- [feature-name]-context.md (X lines)
- [feature-name]-tasks.md (X tasks across X phases)

## Next Steps:
1. Review the plan carefully
2. Start with Phase 1, Task 1
3. Update tasks.md immediately after completing each task
4. Update context.md before compacting conversations

Ready to start implementation!
```

## Notes:

- Use the templates from `dev/templates/` as a guide
- Be thorough in the planning phase
- Break tasks into small, specific chunks
- Include testing tasks in every phase
- Add error handling tasks throughout
- Don't forget documentation tasks
