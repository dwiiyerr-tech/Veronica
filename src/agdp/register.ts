/**
 * One-time registration script for agdp.io / Virtuals Protocol.
 *
 * Prerequisites:
 *   1. Run `acp setup` to create your agent wallet
 *   2. Fund wallet with 100 $VIRTUAL (get from agdp.io/join)
 *   3. Set AGDP_BUILDER_CODE in .env (from agdp.io/join page)
 *   4. Set ACP_API_KEY + ACP_AGENT_ADDRESS in .env
 *
 * Run once:
 *   npx tsx src/agdp/register.ts
 */

import axios from 'axios';
import { config } from '../config.js';
import { VERONICA_MANIFEST } from './manifest.js';

const AGDP_API = 'https://agdp.io/api/v1';
const VIRTUALS_API = 'https://claw-api.virtuals.io';

async function registerOnAGDP() {
  const builderCode = process.env.AGDP_BUILDER_CODE;
  if (!builderCode) {
    console.error('Missing AGDP_BUILDER_CODE. Visit https://agdp.io/join to get one.');
    process.exit(1);
  }
  if (!config.acp.apiKey || !config.acp.agentAddress) {
    console.error('Missing ACP_API_KEY or ACP_AGENT_ADDRESS. Run `acp setup` first.');
    process.exit(1);
  }

  console.log('Registering Veronica on aGDP / Virtuals Protocol...\n');

  // Step 1: Register agent profile with ACP
  console.log('1/3 Updating ACP agent profile...');
  await axios.patch(
    `${VIRTUALS_API}/agents/profile`,
    {
      name: VERONICA_MANIFEST.name,
      description: VERONICA_MANIFEST.description,
      tags: VERONICA_MANIFEST.tags,
      links: VERONICA_MANIFEST.links,
    },
    {
      headers: {
        Authorization: `Bearer ${config.acp.apiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );
  console.log('   Profile updated.');

  // Step 2: Register offering on ACP marketplace
  console.log('2/3 Registering marketplace offering...');
  await axios.post(
    `${VIRTUALS_API}/agents/offerings`,
    {
      name: VERONICA_MANIFEST.offering.name,
      description: VERONICA_MANIFEST.capabilities.join('\n'),
      fee: VERONICA_MANIFEST.offering.minJobFee,
      feeType: 'fixed',
      tags: VERONICA_MANIFEST.tags,
      skillSlug: 'github',
    },
    {
      headers: {
        Authorization: `Bearer ${config.acp.apiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );
  console.log('   Offering registered on ACP marketplace.');

  // Step 3: Submit to aGDP registry with builder code
  console.log('3/3 Submitting to aGDP registry...');
  const { data } = await axios.post(
    `${AGDP_API}/agents/register`,
    {
      builderCode,
      agentAddress: config.acp.agentAddress,
      manifest: VERONICA_MANIFEST,
      agentDiscoveryUrl: VERONICA_MANIFEST.links.agentDiscovery,
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
  console.log('   aGDP registration submitted.');
  console.log('\n=== Registration Complete ===');
  console.log(`Agent address : ${config.acp.agentAddress}`);
  console.log(`aGDP profile  : ${data?.profileUrl ?? 'https://agdp.io/agents/veronica'}`);
  console.log(`Marketplace   : https://claw-api.virtuals.io`);
  console.log('\nNext steps:');
  console.log('  1. Start seller runtime: npm run serve');
  console.log('  2. Monitor jobs        : acp job active');
  console.log('  3. Check earnings      : acp wallet balance');
}

registerOnAGDP().catch((err) => {
  const msg = axios.isAxiosError(err)
    ? `${err.response?.status} ${JSON.stringify(err.response?.data)}`
    : err.message;
  console.error('[register] Failed:', msg);
  process.exit(1);
});
