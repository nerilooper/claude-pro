/**
 * Stop Hook - Quality Control System
 *
 * Runs AFTER Claude finishes responding to perform quality checks:
 * 1. Build Checker - Runs builds on modified repos to catch TypeScript errors
 * 2. Error Handling Reminder - Gentle reminder about error handling best practices
 *
 * This is the "#NoMessLeftBehind" system that ensures zero errors are left unnoticed.
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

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

interface RepoConfig {
  buildCommand: string;
  path: string;
  errorThreshold?: number;
}

// CUSTOMIZE THIS FOR YOUR PROJECT
const REPO_CONFIGS: Record<string, RepoConfig> = {
  backend: {
    buildCommand: 'npm run build',
    path: './backend',
    errorThreshold: 5,
  },
  frontend: {
    buildCommand: 'npm run build',
    path: './frontend',
    errorThreshold: 5,
  },
  server: {
    buildCommand: 'pnpm build',
    path: './apps/server',
    errorThreshold: 5,
  },
  client: {
    buildCommand: 'pnpm build',
    path: './apps/client',
    errorThreshold: 5,
  },
  // Add more repos as needed
};

const ERROR_THRESHOLD = 5; // Recommend agent if >= this many errors

export default async function stopHook(): Promise<void> {
  try {
    console.error('\n[Quality Control] Running post-response checks...\n');

    // Load edit logs from PostToolUse hook
    const logsPath = path.join(__dirname, 'edit-logs.json');

    if (!fs.existsSync(logsPath)) {
      console.error('[Quality Control] No edits detected in this response');
      return;
    }

    const logs: EditLogs = JSON.parse(fs.readFileSync(logsPath, 'utf-8'));

    if (logs.edits.length === 0) {
      return;
    }

    // Get unique repos that were modified
    const modifiedRepos = [...new Set(logs.edits.map((edit) => edit.repo))];

    console.error(`[Quality Control] Modified repos: ${modifiedRepos.join(', ')}\n`);

    // Run quality checks
    await runBuildChecker(modifiedRepos, logs.edits);
    await showErrorHandlingReminder(logs.edits);

    // Clear edit logs after processing
    fs.unlinkSync(logsPath);
  } catch (error) {
    console.error('[Quality Control] Error:', error);
    // Fail gracefully
  }
}

/**
 * 1. Build Checker - Runs build scripts on modified repos
 */
async function runBuildChecker(
  modifiedRepos: string[],
  edits: EditLog[]
): Promise<void> {
  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.error('🔨 BUILD CHECKER');
  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  for (const repo of modifiedRepos) {
    const config = REPO_CONFIGS[repo];

    if (!config) {
      console.error(`⚠️  No build config for repo: ${repo}\n`);
      continue;
    }

    console.error(`📦 Building ${repo}...`);

    try {
      const output = execSync(`cd ${config.path} && ${config.buildCommand}`, {
        encoding: 'utf-8',
        stdio: 'pipe',
        timeout: 60000, // 60 second timeout
      });

      console.error(`✅ ${repo} build successful\n`);
    } catch (error: any) {
      // Build failed - parse errors
      const errorOutput = error.stdout || error.stderr || '';
      const errors = parseTypeScriptErrors(errorOutput);

      if (errors.length === 0) {
        console.error(`❌ ${repo} build failed (unknown error)\n`);
        console.error(errorOutput);
        continue;
      }

      console.error(`❌ ${repo} build failed with ${errors.length} error(s)\n`);

      const threshold = config.errorThreshold || ERROR_THRESHOLD;

      if (errors.length < threshold) {
        // Show errors to Claude to fix
        console.error('TypeScript Errors:');
        errors.slice(0, 10).forEach((err, i) => {
          console.error(`  ${i + 1}. ${err}`);
        });
        console.error('');
      } else {
        // Too many errors - recommend agent
        console.error(`⚠️  ${errors.length} errors detected (threshold: ${threshold})`);
        console.error('');
        console.error('💡 Recommendation:');
        console.error('   Launch the auto-error-resolver agent to systematically fix these errors.');
        console.error('');
        console.error('   Usage: @auto-error-resolver');
        console.error('');
      }
    }
  }

  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

/**
 * 2. Error Handling Reminder - Gentle philosophy reminder
 */
async function showErrorHandlingReminder(edits: EditLog[]): Promise<void> {
  // Analyze edited files for risky patterns
  const riskyFiles = await analyzeFilesForRiskyPatterns(edits);

  if (riskyFiles.length === 0) {
    return;
  }

  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.error('📋 ERROR HANDLING SELF-CHECK');
  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  const backendFiles = riskyFiles.filter((f) => f.type === 'backend');
  const frontendFiles = riskyFiles.filter((f) => f.type === 'frontend');

  if (backendFiles.length > 0) {
    console.error('⚠️  Backend Changes Detected');
    console.error(`   ${backendFiles.length} file(s) with potentially risky code\n`);

    console.error('   ❓ Did you add Sentry.captureException() in catch blocks?');
    console.error('   ❓ Are Prisma operations wrapped in error handling?');
    console.error('   ❓ Do controllers extend BaseController?\n');

    console.error('   💡 Backend Best Practice:');
    console.error('      - All errors should be captured to monitoring (Sentry)');
    console.error('      - Controllers should extend BaseController');
    console.error('      - Repository operations should have try-catch blocks\n');
  }

  if (frontendFiles.length > 0) {
    console.error('⚠️  Frontend Changes Detected');
    console.error(`   ${frontendFiles.length} file(s) with potentially risky code\n`);

    console.error('   ❓ Are components wrapped in ErrorBoundary?');
    console.error('   ❓ Are async operations handled with try-catch?');
    console.error('   ❓ Are mutations showing proper error toasts?\n');

    console.error('   💡 Frontend Best Practice:');
    console.error('      - Wrap Suspense in ErrorBoundary');
    console.error('      - Show error toasts for failed mutations');
    console.error('      - Handle loading/error states properly\n');
  }

  console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

/**
 * Analyzes files for risky patterns that need error handling
 */
async function analyzeFilesForRiskyPatterns(
  edits: EditLog[]
): Promise<Array<{ file: string; type: 'backend' | 'frontend'; patterns: string[] }>> {
  const riskyFiles: Array<{ file: string; type: 'backend' | 'frontend'; patterns: string[] }> = [];

  for (const edit of edits) {
    try {
      if (!fs.existsSync(edit.file)) {
        continue;
      }

      const content = fs.readFileSync(edit.file, 'utf-8');
      const patterns: string[] = [];

      // Backend risky patterns
      const isBackend =
        edit.file.includes('backend') ||
        edit.file.includes('server') ||
        edit.file.includes('api') ||
        edit.file.includes('controller') ||
        edit.file.includes('service') ||
        edit.file.includes('repository');

      if (isBackend) {
        if (/try\s*{/.test(content)) patterns.push('try-catch');
        if (/async\s+/.test(content)) patterns.push('async operations');
        if (/prisma\./.test(content)) patterns.push('database operations');
        if (/export\s+class\s+\w+Controller/.test(content)) patterns.push('controller');
        if (/router\./.test(content)) patterns.push('route definition');

        if (patterns.length > 0) {
          riskyFiles.push({ file: edit.file, type: 'backend', patterns });
        }
      }

      // Frontend risky patterns
      const isFrontend =
        (edit.file.includes('frontend') ||
          edit.file.includes('client') ||
          edit.file.includes('components')) &&
        (edit.file.endsWith('.tsx') || edit.file.endsWith('.ts'));

      if (isFrontend) {
        if (/useMutation/.test(content)) patterns.push('mutation');
        if (/async\s+/.test(content)) patterns.push('async operations');
        if (/<Suspense/.test(content)) patterns.push('Suspense');
        if (/try\s*{/.test(content)) patterns.push('try-catch');

        if (patterns.length > 0) {
          riskyFiles.push({ file: edit.file, type: 'frontend', patterns });
        }
      }
    } catch (error) {
      // Skip files that can't be read
      continue;
    }
  }

  return riskyFiles;
}

/**
 * Parses TypeScript build output to extract errors
 */
function parseTypeScriptErrors(output: string): string[] {
  const errors: string[] = [];
  const lines = output.split('\n');

  for (const line of lines) {
    // Match TypeScript error format: "file.ts(line,col): error TS1234: message"
    if (/\.(ts|tsx)\(\d+,\d+\): error TS\d+:/.test(line)) {
      errors.push(line.trim());
    }

    // Match alternative format: "file.ts:line:col - error TS1234: message"
    if (/\.(ts|tsx):\d+:\d+ - error TS\d+:/.test(line)) {
      errors.push(line.trim());
    }
  }

  return errors;
}
