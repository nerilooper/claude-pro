/**
 * ContextLimitApproaching Hook
 *
 * Runs when context usage reaches a certain threshold (typically 80-90%).
 * Reminds the user to update dev docs before compacting the conversation.
 *
 * This ensures you don't lose important context when auto-compaction occurs.
 */

export default async function contextLimitApproachingHook(
  contextUsage: number
): Promise<void> {
  try {
    console.error('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.error('⚠️  CONTEXT LIMIT APPROACHING');
    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    console.error(`📊 Current context usage: ${Math.round(contextUsage * 100)}%\n`);

    console.error('💡 Recommended Actions:\n');
    console.error('   1. Run /update-dev-docs to save current progress');
    console.error('   2. Update task checklist with completed items');
    console.error('   3. Note any important decisions in context.md');
    console.error('   4. Compact conversation when ready\n');

    console.error('📝 Dev Docs Commands:');
    console.error('   /update-dev-docs    - Update all dev doc files');
    console.error('   /dev-docs           - Create new task documentation\n');

    console.error('💾 What to save before compacting:');
    console.error('   ✓ Completed tasks (mark in tasks.md)');
    console.error('   ✓ Important decisions (add to context.md)');
    console.error('   ✓ Next steps (update plan.md)');
    console.error('   ✓ Key file paths (add to context.md)');
    console.error('   ✓ Any unresolved issues (note in tasks.md)\n');

    console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  } catch (error) {
    console.error('[Context Limit Hook] Error:', error);
    // Fail gracefully
  }
}
