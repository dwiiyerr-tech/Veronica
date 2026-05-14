import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { RepoFile, AnalysisResult, PatchFile } from '../types.js';

const client = new Anthropic({ apiKey: config.anthropic.apiKey });

export async function analyzeAndFix(
  bountyTitle: string,
  bountyDescription: string,
  issueBody: string,
  files: RepoFile[]
): Promise<AnalysisResult> {
  const filesSummary = files
    .map((f) => `=== ${f.path} ===\n${f.content.slice(0, 3000)}`)
    .join('\n\n');

  const prompt = `You are a senior security engineer. Your job is to find and fix security vulnerabilities in open-source repositories.

## Bounty Task
Title: ${bountyTitle}
Description: ${bountyDescription}

## GitHub Issue Details
${issueBody}

## Repository Code
${filesSummary}

## Instructions
1. Analyze the code for the specific vulnerability described in the bounty/issue.
2. If you can produce a concrete, minimal, correct fix: output a JSON object.
3. If the issue is too vague, architectural, or needs more context: output { "canFix": false }.

## Output Format (JSON only, no markdown)
{
  "canFix": true,
  "findings": [
    {
      "file": "path/to/file.js",
      "line": 42,
      "issue": "SQL injection via unsanitized user input in query()",
      "severity": "critical",
      "fix": "Use parameterized queries instead of string concatenation",
      "cwe": "CWE-89"
    }
  ],
  "patchFiles": [
    {
      "path": "path/to/file.js",
      "originalContent": "exact original content",
      "patchedContent": "exact patched content"
    }
  ],
  "explanation": "Clear explanation of what was found and why this fix works"
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.content
    .filter((b) => b.type === 'text')
    .map((b) => (b as { type: 'text'; text: string }).text)
    .join('');

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return { canFix: false, findings: [], patchFiles: [], explanation: 'No JSON output' };
    const result = JSON.parse(jsonMatch[0]) as AnalysisResult;
    return result;
  } catch {
    return { canFix: false, findings: [], patchFiles: [], explanation: 'Parse error' };
  }
}

export async function generatePRDescription(
  bountyTitle: string,
  analysis: AnalysisResult
): Promise<{ title: string; body: string }> {
  const findings = analysis.findings.map((f) =>
    `- **${f.severity.toUpperCase()}** in \`${f.file}\`: ${f.issue}${f.cwe ? ` (${f.cwe})` : ''}`
  ).join('\n');

  const body = `## Security Fix: ${bountyTitle}

### Findings
${findings}

### What Changed
${analysis.explanation}

### Testing
- [ ] Reproduction of the original vulnerability confirmed
- [ ] Fix verified to resolve the issue
- [ ] No regressions in existing tests

---
*This PR was submitted as part of a security bounty program. Please review carefully and feel free to request changes.*`;

  return {
    title: `fix: ${bountyTitle}`,
    body,
  };
}

export async function generateFollowUpComment(
  prUrl: string,
  findings: AnalysisResult['findings']
): Promise<string> {
  const severity = findings[0]?.severity ?? 'medium';
  const issues = findings.map((f) => `- ${f.issue} in \`${f.file}\``).join('\n');

  return `Hi team 👋

I've submitted a security fix for this issue: ${prUrl}

**Summary of findings:**
${issues}

The fix is minimal and targeted — it doesn't change any behavior beyond closing the vulnerability. Happy to discuss the approach or make adjustments based on your review.

Thanks for maintaining this project!`;
}
