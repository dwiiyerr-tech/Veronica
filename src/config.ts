import dotenv from 'dotenv';
dotenv.config();

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

export const config = {
  github: {
    token: required('GITHUB_TOKEN'),
    username: required('GITHUB_USERNAME'),
  },
  anthropic: {
    apiKey: required('ANTHROPIC_API_KEY'),
  },
  issuehunt: {
    apiKey: process.env.ISSUEHUNT_API_KEY,
    baseUrl: 'https://issuehunt.io/api/v1',
  },
  algora: {
    baseUrl: 'https://console.algora.io/api',
  },
  acp: {
    apiKey: process.env.ACP_API_KEY,
    agentAddress: process.env.ACP_AGENT_ADDRESS,
    apiUrl: process.env.ACP_API_URL || 'https://claw-api.virtuals.io',
    socketUrl: process.env.ACP_SOCKET_URL || 'https://acpx.virtuals.io',
  },
  agent: {
    minBountyUSD: parseFloat(process.env.MIN_BOUNTY_USD || '50'),
    maxBountiesPerRun: parseInt(process.env.MAX_BOUNTIES_PER_RUN || '5'),
    dryRun: process.env.DRY_RUN === 'true',
  },
};
