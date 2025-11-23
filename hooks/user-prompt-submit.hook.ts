/**
 * UserPromptSubmit Hook - Auto Skill Activation
 *
 * Runs BEFORE Claude sees your message to automatically activate relevant skills.
 *
 * How it works:
 * 1. Analyzes user prompt for keywords and intent patterns
 * 2. Checks which files are currently being worked on
 * 3. Matches against skill-rules.json configuration
 * 4. Injects skill activation reminder into Claude's context
 *
 * Configuration: skill-rules.json
 */

import * as fs from 'fs';
import * as path from 'path';

interface SkillRule {
  type: 'domain' | 'guardrail' | 'meta';
  enforcement: 'suggest' | 'block';
  priority: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  promptTriggers?: {
    keywords?: string[];
    intentPatterns?: string[];
  };
  fileTriggers?: {
    pathPatterns?: string[];
    contentPatterns?: string[];
  };
}

interface SkillRules {
  skills: Record<string, SkillRule>;
  globalSettings: {
    maxSkillsPerActivation: number;
    priorityThresholds: {
      critical: number;
      high: number;
      medium: number;
      low: number;
    };
    activationMessage?: {
      template: string;
      format: 'markdown' | 'plain';
    };
  };
}

interface MatchedSkill {
  name: string;
  rule: SkillRule;
  score: number;
  matchReason: string[];
}

export default async function userPromptSubmitHook(
  userPrompt: string,
  recentFiles?: string[]
): Promise<string> {
  try {
    // Load skill rules configuration
    const skillRulesPath = path.join(__dirname, 'skill-rules.json');

    if (!fs.existsSync(skillRulesPath)) {
      console.error('[Skill Activation] skill-rules.json not found');
      return userPrompt;
    }

    const skillRules: SkillRules = JSON.parse(
      fs.readFileSync(skillRulesPath, 'utf-8')
    );

    // Analyze prompt and find matching skills
    const matchedSkills = analyzePromptForSkills(
      userPrompt,
      recentFiles || [],
      skillRules
    );

    if (matchedSkills.length === 0) {
      return userPrompt;
    }

    // Generate activation message
    const activationMessage = generateActivationMessage(
      matchedSkills,
      skillRules.globalSettings
    );

    // Inject activation message before user prompt
    return `${activationMessage}\n\n${userPrompt}`;
  } catch (error) {
    console.error('[Skill Activation] Error:', error);
    return userPrompt; // Fail gracefully
  }
}

/**
 * Analyzes prompt and recent files to find matching skills
 */
function analyzePromptForSkills(
  userPrompt: string,
  recentFiles: string[],
  skillRules: SkillRules
): MatchedSkill[] {
  const matchedSkills: MatchedSkill[] = [];
  const promptLower = userPrompt.toLowerCase();

  for (const [skillName, rule] of Object.entries(skillRules.skills)) {
    const matchReasons: string[] = [];
    let score = 0;

    // Check prompt triggers
    if (rule.promptTriggers) {
      // Check keywords
      if (rule.promptTriggers.keywords) {
        const keywordMatches = rule.promptTriggers.keywords.filter((keyword) =>
          promptLower.includes(keyword.toLowerCase())
        );

        if (keywordMatches.length > 0) {
          score += keywordMatches.length * 0.3;
          matchReasons.push(
            `Keywords: ${keywordMatches.join(', ')}`
          );
        }
      }

      // Check intent patterns
      if (rule.promptTriggers.intentPatterns) {
        const intentMatches = rule.promptTriggers.intentPatterns.filter(
          (pattern) => {
            try {
              const regex = new RegExp(pattern, 'i');
              return regex.test(userPrompt);
            } catch {
              return false;
            }
          }
        );

        if (intentMatches.length > 0) {
          score += intentMatches.length * 0.5;
          matchReasons.push(`Intent pattern matched`);
        }
      }
    }

    // Check file triggers
    if (rule.fileTriggers && recentFiles.length > 0) {
      // Check path patterns
      if (rule.fileTriggers.pathPatterns) {
        const pathMatches = recentFiles.filter((file) =>
          rule.fileTriggers!.pathPatterns!.some((pattern) =>
            matchGlobPattern(file, pattern)
          )
        );

        if (pathMatches.length > 0) {
          score += pathMatches.length * 0.4;
          matchReasons.push(`File paths: ${pathMatches.length} file(s)`);
        }
      }

      // Check content patterns (if we had file contents)
      // Skipped for now as we don't have file contents in the hook
    }

    // Add to matched skills if score exceeds threshold
    const threshold = skillRules.globalSettings.priorityThresholds[rule.priority];
    if (score >= threshold) {
      matchedSkills.push({
        name: skillName,
        rule,
        score,
        matchReason: matchReasons,
      });
    }
  }

  // Sort by priority and score
  const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
  matchedSkills.sort((a, b) => {
    const priorityDiff =
      priorityOrder[b.rule.priority] - priorityOrder[a.rule.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return b.score - a.score;
  });

  // Limit to maxSkillsPerActivation
  return matchedSkills.slice(0, skillRules.globalSettings.maxSkillsPerActivation);
}

/**
 * Simple glob pattern matcher
 */
function matchGlobPattern(filePath: string, pattern: string): boolean {
  // Convert glob pattern to regex
  const regexPattern = pattern
    .replace(/\*\*/g, '.*')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]');

  const regex = new RegExp(`^${regexPattern}$`);
  return regex.test(filePath);
}

/**
 * Generates the skill activation message
 */
function generateActivationMessage(
  matchedSkills: MatchedSkill[],
  globalSettings: SkillRules['globalSettings']
): string {
  const priorityEmoji = {
    critical: '🚨',
    high: '📚',
    medium: '💡',
    low: 'ℹ️',
  };

  const lines = [
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    '🎯 SKILL ACTIVATION CHECK',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    '',
    'Based on your request, the following skill(s) may be relevant:',
    '',
  ];

  for (const skill of matchedSkills) {
    const emoji = priorityEmoji[skill.rule.priority];
    const priority = skill.rule.priority.toUpperCase();

    lines.push(`${emoji} ${skill.name} (${priority} PRIORITY)`);
    lines.push(`   ${skill.rule.description}`);

    if (skill.matchReason.length > 0) {
      lines.push(`   Match: ${skill.matchReason.join(', ')}`);
    }

    lines.push('');
  }

  lines.push('💡 Please review and use these skills to ensure consistent implementation.');
  lines.push('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  return lines.join('\n');
}
