import axios from 'axios';
import { Bounty } from '../types.js';
import { config } from '../config.js';

interface IssueHuntIssue {
  uid: string;
  title: string;
  body: string;
  funded_sum: number;
  currency: string;
  repository: {
    full_name: string;
    html_url: string;
    language: string;
  };
  number: number;
  html_url: string;
  labels: Array<{ name: string }>;
  claim_url?: string;
}

export async function fetchIssueHuntBounties(): Promise<Bounty[]> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (config.issuehunt.apiKey) {
    headers['IssueHunt-Api-Key'] = config.issuehunt.apiKey;
  }

  const { data } = await axios.get<{ items: IssueHuntIssue[] }>(
    `${config.issuehunt.baseUrl}/issues`,
    {
      headers,
      params: {
        filter: 'open',
        sort: 'funded_sum',
        direction: 'desc',
        per_page: 50,
      },
      timeout: 10000,
    }
  );

  return (data.items || [])
    .filter((issue) => {
      const amountUSD = normalizeToUSD(issue.funded_sum, issue.currency);
      return amountUSD >= config.agent.minBountyUSD;
    })
    .map((issue) => {
      const [owner, name] = issue.repository.full_name.split('/');
      return {
        id: issue.uid,
        platform: 'issuehunt' as const,
        title: issue.title,
        description: issue.body || '',
        amountUSD: normalizeToUSD(issue.funded_sum, issue.currency),
        currency: issue.currency,
        repoOwner: owner,
        repoName: name,
        repoUrl: issue.repository.html_url,
        issueNumber: issue.number,
        issueUrl: issue.html_url,
        labels: issue.labels.map((l) => l.name),
        language: issue.repository.language,
        claimUrl: issue.claim_url,
      };
    });
}

function normalizeToUSD(amount: number, currency: string): number {
  // Rates approximated; in production, fetch live rates
  const rates: Record<string, number> = {
    USD: 1,
    ETH: 2500,
    USDT: 1,
    USDC: 1,
    DAI: 1,
  };
  return amount * (rates[currency.toUpperCase()] ?? 1);
}
