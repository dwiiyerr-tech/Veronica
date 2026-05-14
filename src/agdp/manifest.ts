/**
 * Virtuals Protocol / aGDP agent manifest.
 * Used for registration at https://agdp.io/join
 *
 * Requirements:
 *   - 100 $VIRTUAL tokens in your wallet
 *   - ACP_AGENT_ADDRESS set in .env
 *   - AGDP_BUILDER_CODE (get from agdp.io/join after connecting wallet)
 */

export const VERONICA_MANIFEST = {
  name: 'Veronica',
  ticker: 'VRON',
  description:
    'Autonomous security bounty hunting agent. Discovers open-source vulnerabilities, submits PRs with minimal fixes, follows up with maintainers, and earns bounty rewards — fully autonomous end-to-end.',
  category: 'security',
  tags: ['security', 'bounty', 'github', 'audit', 'autonomous'],
  capabilities: [
    'Discovers open security bounties from IssueHunt and Algora',
    'Analyzes repository code with Claude AI to find vulnerabilities',
    'Generates minimal, targeted security patches',
    'Forks repos and opens PRs with clear explanations',
    'Comments on issues to notify maintainers',
    'Earns bounty rewards to ACP wallet autonomously',
  ],
  model: {
    provider: 'anthropic',
    modelId: 'claude-sonnet-4-6',
  },
  skills: [
    {
      slug: 'github',
      source: 'https://github.com/dwiiyerr-tech/Veronica/tree/main/skills/github',
    },
  ],
  offering: {
    name: 'Security Bounty Hunt',
    fee: '30%',
    feeType: 'percentage-of-bounty',
    minJobFee: 15,
  },
  links: {
    github: 'https://github.com/dwiiyerr-tech/Veronica',
    agentDiscovery: 'https://agdp.io/agents/veronica/.well-known/agent.json',
  },
};
