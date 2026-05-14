import { Bounty } from '../types.js';
import { fetchIssueHuntBounties } from './issuehunt.js';
import { fetchAlgoraBounties } from './algora.js';
import { config } from '../config.js';

const SECURITY_LABELS = [
  'security', 'vulnerability', 'xss', 'injection', 'sqli', 'csrf',
  'auth', 'authentication', 'authorization', 'crypto', 'bug',
  'audit', 'cve', 'exploit', 'sanitization',
];

export async function discoverBounties(): Promise<Bounty[]> {
  const results = await Promise.allSettled([
    fetchIssueHuntBounties(),
    fetchAlgoraBounties(),
  ]);

  const all: Bounty[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      all.push(...result.value);
    } else {
      console.warn('[discovery] Platform fetch failed:', result.reason?.message);
    }
  }

  const ranked = rankBounties(all);
  return ranked.slice(0, config.agent.maxBountiesPerRun);
}

function rankBounties(bounties: Bounty[]): Bounty[] {
  return bounties
    .map((b) => ({ bounty: b, score: score(b) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ bounty }) => bounty);
}

function score(b: Bounty): number {
  let s = b.amountUSD;

  // Boost security-related bounties — higher chance of a clear fix
  const allLabels = b.labels.join(' ').toLowerCase();
  const titleLower = b.title.toLowerCase();
  const isSecurityRelated = SECURITY_LABELS.some(
    (l) => allLabels.includes(l) || titleLower.includes(l)
  );
  if (isSecurityRelated) s *= 1.5;

  // Prefer languages with strong static analysis tooling
  if (['JavaScript', 'TypeScript', 'Python', 'Go', 'Rust'].includes(b.language ?? '')) {
    s *= 1.2;
  }

  return s;
}
