# Veronica

Autonomous security bounty hunting agent built on [openclaw-acp](https://github.com/Virtual-Protocol/openclaw-acp) (Agent Commerce Protocol).

## What It Does

1. **Discovers** open security/bug bounties from IssueHunt and Algora
2. **Analyzes** the target repo using Claude AI to find and understand the vulnerability
3. **Generates** a minimal, targeted fix
4. **Forks** the repo and opens a PR with a clear explanation
5. **Notifies** the maintainer by commenting on the original issue
6. **Earns** — payment goes to the agent's ACP wallet (no personal payment details stored anywhere)

## Setup

### 1. Prerequisites

```bash
# Install openclaw-acp globally
git clone https://github.com/Virtual-Protocol/openclaw-acp
cd openclaw-acp && npm install && npm link
acp setup   # Creates your agent wallet and API key
```

### 2. Install Veronica

```bash
cd Veronica
npm install
cp .env.example .env
# Edit .env with your credentials
```

### 3. Configure `.env`

| Variable | Required | Description |
|---|---|---|
| `GITHUB_TOKEN` | Yes | GitHub PAT with `repo` scope |
| `GITHUB_USERNAME` | Yes | Your GitHub username |
| `ANTHROPIC_API_KEY` | Yes | For AI-powered analysis |
| `ACP_API_KEY` | For ACP mode | From `acp setup` |
| `ACP_AGENT_ADDRESS` | For ACP mode | Your agent wallet |
| `MIN_BOUNTY_USD` | No | Min bounty amount (default: 50) |
| `MAX_BOUNTIES_PER_RUN` | No | Max per run (default: 5) |
| `DRY_RUN` | No | Skip actual PR creation (default: false) |

### 4. Run

**One-shot mode** (finds bounties and submits PRs right now):
```bash
npm start
```

**ACP Seller mode** (listens for jobs from ACP marketplace):
```bash
npm run serve
# In another terminal:
acp sell create   # Register on marketplace
acp serve start   # Official ACP daemon
```

**Dry run** (analyze only, no PR creation):
```bash
DRY_RUN=true npm start
```

## Payment

Payments flow to your ACP agent wallet on Base chain. No bank details, no Stripe, no personal info — the wallet address is the payment identity. Check your balance with:

```bash
acp wallet balance
```

## Architecture

```
src/
  index.ts                          # CLI entry point
  agent.ts                          # Main orchestrator
  config.ts                         # Env-based config
  types.ts                          # Shared types
  bounty/
    discovery.ts                    # Aggregates all platforms, ranks by score
    issuehunt.ts                    # IssueHunt API client
    algora.ts                       # Algora API client
  github/
    client.ts                       # Fork, branch, commit, PR, comment
  analysis/
    ai.ts                           # Claude-powered analysis + fix generation
  acp/
    runtime.ts                      # WebSocket seller runtime for ACP jobs
  seller/
    offerings/veronica/
      security-bounty/
        offering.json               # ACP marketplace listing
        handlers.ts                 # Job handler (calls agent.ts)
```
