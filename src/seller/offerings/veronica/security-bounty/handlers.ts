import { ACPJob, BountyWorkResult } from '../../../../types.js';
import { runBountyHunter } from '../../../../agent.js';

export async function executeJob(job: ACPJob): Promise<{
  success: boolean;
  deliverables: BountyWorkResult[];
  summary: string;
}> {
  console.log(`[handler] Starting job ${job.jobId} from ${job.buyerAddress}`);

  const overrides: Record<string, unknown> = {};

  if (typeof job.requirements.minBountyUSD === 'number') {
    overrides.minBountyUSD = job.requirements.minBountyUSD;
  }
  if (typeof job.requirements.maxBountiesPerRun === 'number') {
    overrides.maxBountiesPerRun = job.requirements.maxBountiesPerRun;
  }

  const results = await runBountyHunter(overrides);

  const successful = results.filter((r) => r.success);
  const totalEarnings = successful.reduce((sum, r) => sum + (r.earningsUSD ?? 0), 0);

  return {
    success: successful.length > 0,
    deliverables: results,
    summary: `Processed ${results.length} bounties. ${successful.length} PRs submitted. Estimated earnings: $${totalEarnings.toFixed(2)}`,
  };
}
