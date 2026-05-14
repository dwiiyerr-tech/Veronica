import { config } from './config.js';
import { discoverBounties } from './bounty/discovery.js';
import { getRepoFiles, forkRepo, createBranch, commitFilePatch, createPR, commentOnIssue, getIssueBody } from './github/client.js';
import { analyzeAndFix, generatePRDescription, generateFollowUpComment } from './analysis/ai.js';
import { Bounty, BountyWorkResult } from './types.js';

const BRANCH_PREFIX = 'veronica/fix';

export async function runBountyHunter(
  overrides: Record<string, unknown> = {}
): Promise<BountyWorkResult[]> {
  const minBountyUSD = (overrides.minBountyUSD as number) ?? config.agent.minBountyUSD;
  const maxBounties = (overrides.maxBountiesPerRun as number) ?? config.agent.maxBountiesPerRun;

  console.log(`[agent] Starting bounty hunt. Min: $${minBountyUSD}, Max per run: ${maxBounties}`);

  const bounties = await discoverBounties();
  console.log(`[agent] Discovered ${bounties.length} bounties above $${minBountyUSD}`);

  const results: BountyWorkResult[] = [];

  for (const bounty of bounties.slice(0, maxBounties)) {
    const result = await processBounty(bounty);
    results.push(result);

    if (result.success) {
      console.log(`[agent] SUCCESS: ${bounty.title} — PR: ${result.prResult?.prUrl}`);
    } else {
      console.log(`[agent] SKIP: ${bounty.title} — ${result.error}`);
    }
  }

  return results;
}

async function processBounty(bounty: Bounty): Promise<BountyWorkResult> {
  const base: BountyWorkResult = {
    bountyId: bounty.id,
    platform: bounty.platform,
    success: false,
  };

  try {
    console.log(`[agent] Analyzing: ${bounty.repoOwner}/${bounty.repoName} — "${bounty.title}"`);

    // 1. Fetch issue details and repo files
    const [issueBody, files] = await Promise.all([
      getIssueBody(bounty.repoOwner, bounty.repoName, bounty.issueNumber),
      getRepoFiles(bounty.repoOwner, bounty.repoName),
    ]);

    if (files.length === 0) {
      return { ...base, error: 'No readable code files found' };
    }

    // 2. AI analysis — find and fix the vulnerability
    const analysis = await analyzeAndFix(
      bounty.title,
      bounty.description,
      issueBody,
      files
    );

    if (!analysis.canFix || analysis.patchFiles.length === 0) {
      return { ...base, error: `Cannot fix: ${analysis.explanation}` };
    }

    console.log(`[agent] Found ${analysis.findings.length} finding(s). Preparing PR...`);

    if (config.agent.dryRun) {
      console.log('[agent] DRY RUN — skipping fork/PR creation');
      return { ...base, success: true, earningsUSD: bounty.amountUSD * 0.7 };
    }

    // 3. Fork the repo into agent's GitHub account
    const forkFullName = await forkRepo(bounty.repoOwner, bounty.repoName);
    const [forkOwner] = forkFullName.split('/');

    // 4. Create a fix branch
    const branch = `${BRANCH_PREFIX}-${bounty.issueNumber}-${Date.now()}`;
    await createBranch(forkOwner, bounty.repoName, branch);

    // 5. Commit all patched files
    for (const patch of analysis.patchFiles) {
      await commitFilePatch(
        forkOwner,
        bounty.repoName,
        branch,
        patch.path,
        patch.patchedContent,
        `fix: ${bounty.title.slice(0, 70)}`
      );
    }

    // 6. Open PR against upstream
    const { title, body } = await generatePRDescription(bounty.title, analysis);
    const pr = await createPR(
      bounty.repoOwner,
      bounty.repoName,
      forkOwner,
      branch,
      title,
      body
    );

    // 7. Comment on the original issue to notify maintainer
    const followUp = await generateFollowUpComment(pr.url, analysis.findings);
    await commentOnIssue(bounty.repoOwner, bounty.repoName, bounty.issueNumber, followUp);

    return {
      ...base,
      success: true,
      prResult: { prUrl: pr.url, prNumber: pr.number, branch, sha: '' },
      // Payment comes to ACP wallet once PR is merged and bounty verified
      // No personal payment details ever stored — wallet address is the identity
      earningsUSD: bounty.amountUSD * 0.7, // estimated after platform fee
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ...base, error: message };
  }
}
