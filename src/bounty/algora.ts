import axios from 'axios';
import { Bounty } from '../types.js';
import { config } from '../config.js';

interface AlgoraBounty {
  id: string;
  title: string;
  body: string;
  reward_formatted: string;
  reward_cents: number;
  repo: {
    owner: string;
    name: string;
    html_url: string;
    language: string;
  };
  issue_number: number;
  issue_url: string;
  labels: string[];
  status: string;
}

export async function fetchAlgoraBounties(): Promise<Bounty[]> {
  const { data } = await axios.get<{ data: AlgoraBounty[] }>(
    `${config.algora.baseUrl}/bounties`,
    {
      params: { status: 'open', sort: 'reward', per_page: 50 },
      timeout: 10000,
    }
  );

  return (data.data || [])
    .filter((b) => {
      const amountUSD = b.reward_cents / 100;
      return amountUSD >= config.agent.minBountyUSD;
    })
    .map((b) => ({
      id: b.id,
      platform: 'algora' as const,
      title: b.title,
      description: b.body || '',
      amountUSD: b.reward_cents / 100,
      currency: 'USD',
      repoOwner: b.repo.owner,
      repoName: b.repo.name,
      repoUrl: b.repo.html_url,
      issueNumber: b.issue_number,
      issueUrl: b.issue_url,
      labels: b.labels,
      language: b.repo.language,
    }));
}
