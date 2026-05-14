import { runBountyHunter } from './agent.js';

async function main() {
  console.log('=== Veronica — Autonomous Security Bounty Agent ===\n');

  const results = await runBountyHunter();

  const successful = results.filter((r) => r.success);
  const failed = results.filter((r) => !r.success);
  const totalEarnings = successful.reduce((sum, r) => sum + (r.earningsUSD ?? 0), 0);

  console.log('\n=== Run Complete ===');
  console.log(`Bounties processed : ${results.length}`);
  console.log(`PRs submitted      : ${successful.length}`);
  console.log(`Skipped            : ${failed.length}`);
  console.log(`Est. earnings      : $${totalEarnings.toFixed(2)}`);

  if (successful.length > 0) {
    console.log('\nSubmitted PRs:');
    for (const r of successful) {
      console.log(`  [${r.platform}] ${r.prResult?.prUrl}`);
    }
  }
}

main().catch((err) => {
  console.error('[fatal]', err instanceof Error ? err.message : err);
  process.exit(1);
});
