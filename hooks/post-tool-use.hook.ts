/**
 * PostToolUse Hook - File Edit Tracker
 *
 * Runs AFTER each Edit/Write/MultiEdit operation to track which files were modified.
 *
 * Logs edited files to edit-logs.json for the Stop hook to process.
 * This allows the Stop hook to know which repos need building.
 *
 * Output: .claude/hooks/edit-logs.json
 */

import * as fs from 'fs';
import * as path from 'path';

interface EditLog {
  file: string;
  repo: string;
  timestamp: string;
  tool: string;
}

interface EditLogs {
  sessionId: string;
  edits: EditLog[];
}

export default async function postToolUseHook(
  toolName: string,
  toolInput: any,
  toolOutput: any
): Promise<void> {
  try {
    // Only track Edit, Write, and MultiEdit operations
    if (!['Edit', 'Write', 'MultiEdit'].includes(toolName)) {
      return;
    }

    // Extract file path from tool input
    const filePath = extractFilePath(toolName, toolInput);
    if (!filePath) {
      return;
    }

    // Determine which repo this file belongs to
    const repo = determineRepo(filePath);

    // Load existing logs
    const logsPath = path.join(__dirname, 'edit-logs.json');
    let logs: EditLogs;

    if (fs.existsSync(logsPath)) {
      logs = JSON.parse(fs.readFileSync(logsPath, 'utf-8'));
    } else {
      logs = {
        sessionId: generateSessionId(),
        edits: [],
      };
    }

    // Add new edit log
    logs.edits.push({
      file: filePath,
      repo,
      timestamp: new Date().toISOString(),
      tool: toolName,
    });

    // Save logs
    fs.writeFileSync(logsPath, JSON.stringify(logs, null, 2));

    console.error(`[Edit Tracker] Logged: ${repo}/${path.basename(filePath)}`);
  } catch (error) {
    console.error('[Edit Tracker] Error:', error);
    // Fail gracefully - don't interrupt Claude's work
  }
}

/**
 * Extracts file path from tool input
 */
function extractFilePath(toolName: string, toolInput: any): string | null {
  try {
    if (toolName === 'Edit' || toolName === 'Write') {
      return toolInput.file_path || toolInput.path || null;
    }

    if (toolName === 'MultiEdit') {
      // MultiEdit operates on multiple files
      // For now, we'll just track the first file
      // You could enhance this to track all files
      if (Array.isArray(toolInput.edits) && toolInput.edits.length > 0) {
        return toolInput.edits[0].file_path || toolInput.edits[0].path || null;
      }
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Determines which repo a file belongs to based on path
 *
 * CUSTOMIZE THIS FOR YOUR PROJECT STRUCTURE
 */
function determineRepo(filePath: string): string {
  // Normalize path
  const normalizedPath = filePath.replace(/\\/g, '/');

  // Define repo patterns for your project
  // IMPORTANT: Customize these patterns to match your project structure
  const repoPatterns = [
    { pattern: /^.*\/backend\//, name: 'backend' },
    { pattern: /^.*\/frontend\//, name: 'frontend' },
    { pattern: /^.*\/server\//, name: 'server' },
    { pattern: /^.*\/client\//, name: 'client' },
    { pattern: /^.*\/api\//, name: 'api' },
    { pattern: /^.*\/app\//, name: 'app' },
    { pattern: /^.*\/packages\//, name: 'packages' },
    { pattern: /^.*\/libs\//, name: 'libs' },
    { pattern: /^.*\/apps\/([^\/]+)\//, name: '$1' }, // Nx monorepo pattern
  ];

  for (const { pattern, name } of repoPatterns) {
    const match = normalizedPath.match(pattern);
    if (match) {
      return name === '$1' && match[1] ? match[1] : name;
    }
  }

  // Default to 'root' if no pattern matches
  return 'root';
}

/**
 * Generates a unique session ID
 */
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
}

/**
 * Clears edit logs (called from Stop hook after processing)
 */
export function clearEditLogs(): void {
  try {
    const logsPath = path.join(__dirname, 'edit-logs.json');
    if (fs.existsSync(logsPath)) {
      fs.unlinkSync(logsPath);
      console.error('[Edit Tracker] Logs cleared');
    }
  } catch (error) {
    console.error('[Edit Tracker] Error clearing logs:', error);
  }
}
