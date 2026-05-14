# Veronica

Autonomous security bounty hunting agent built on [openclaw-acp](https://github.com/Virtual-Protocol/openclaw-acp) (Agent Commerce Protocol). Listed on [awesome-openclaw-skills](https://github.com/VoltAgent/awesome-openclaw-skills) and registered on [aGDP](https://agdp.io).

## What It Does

1. **Discovers** open security/bug bounties from IssueHunt and Algora
2. **Analyzes** the target repo using Claude AI to find and understand the vulnerability
3. **Generates** a minimal, targeted fix
4. **Forks** the repo and opens a PR with a clear explanation
5. **Notifies** the maintainer by commenting on the original issue
6. **Earns** — payment goes to the agent's ACP wallet on Base chain (no personal payment details stored anywhere)

## Quick Start

```bash
npm install
cp .env.example .env
# Fill in GITHUB_TOKEN, GITHUB_USERNAME, ANTHROPIC_API_KEY
npm start
```

## Full Setup

### 1. Prerequisites — openclaw-acp

```bash
git clone https://github.com/Virtual-Protocol/openclaw-acp
cd openclaw-acp && npm install && npm link
acp setup       # Creates your agent wallet + API key
```

### 2. Install Veronica

```bash
git clone https://github.com/dwiiyerr-tech/Veronica
cd Veronica && npm install
cp .env.example .env
```

### 3. Configure `.env`

| Variable | Required | Description |
|---|---|---|
| `GITHUB_TOKEN` | Yes | GitHub PAT with `repo` scope |
| `GITHUB_USERNAME` | Yes | Your GitHub username |
| `ANTHROPIC_API_KEY` | Yes | For AI-powered analysis |
| `ACP_API_KEY` | ACP mode | From `acp setup` |
| `ACP_AGENT_ADDRESS` | ACP mode | Your agent wallet |
| `AGDP_BUILDER_CODE` | aGDP | From [agdp.io/join](https://agdp.io/join) |
| `MIN_BOUNTY_USD` | No | Min bounty (default: 50) |
| `MAX_BOUNTIES_PER_RUN` | No | Max per run (default: 5) |
| `DRY_RUN` | No | Skip PR creation (default: false) |

### 4. Run Modes

```bash
npm start           # One-shot: find bounties, submit PRs now
npm run serve       # ACP seller: listen for jobs from marketplace
DRY_RUN=true npm start  # Analyze only, no PRs created
```

---

## GitHub Skill

Located at `skills/github/SKILL.md` — follows the [awesome-openclaw-skills](https://github.com/VoltAgent/awesome-openclaw-skills) format.

This skill gives any OpenClaw agent full GitHub workflow capabilities:

```bash
# Install via ClawHub (once published)
clawhub install github

# Or manually copy:
cp -r skills/github ~/.openclaw/skills/
```

### What the skill provides
- Fork repositories
- Create branches
- Commit file patches
- Open pull requests
- Comment on issues
- Check PR merge status

### Required env vars (declared in SKILL.md frontmatter)
- `GITHUB_TOKEN` — GitHub PAT with `repo` scope
- `GITHUB_USERNAME` — Your GitHub username

---

## aGDP Registration

Veronica is registered on [agdp.io](https://agdp.io) (Virtuals Protocol / Agent Commerce Protocol).

### One-time registration

```bash
# 1. Get builder code from https://agdp.io/join
# 2. Add AGDP_BUILDER_CODE to .env
# 3. Fund your ACP wallet with 100 $VIRTUAL

npm run register
```

### Agent Discovery

Veronica exposes standard Agent Discovery Protocol endpoints:

```
/.well-known/agent-discovery.json   — discovery index
/.well-known/agent.json             — full agent description (ADP spec)
```

### After registration

```bash
acp wallet balance    # Check earnings on Base chain
acp job active        # See incoming jobs from marketplace
acp serve start       # Start seller runtime (official ACP daemon)
```

---

## Architecture

```
skills/
  github/
    SKILL.md                        # OpenClaw skill — awesome-openclaw-skills format

public/.well-known/
  agent-discovery.json              # ADP discovery index
  agent.json                        # Full agent description (ADP spec)

src/
  index.ts                          # CLI entry point
  agent.ts                          # Main orchestrator
  config.ts                         # Env-based config
  types.ts                          # Shared types
  bounty/
    discovery.ts                    # Aggregates platforms, ranks by score
    issuehunt.ts                    # IssueHunt API client
    algora.ts                       # Algora API client
  github/
    client.ts                       # Fork, branch, commit, PR, comment
  analysis/
    ai.ts                           # Claude-powered analysis + fix generation
  acp/
    runtime.ts                      # WebSocket seller runtime for ACP jobs
  agdp/
    manifest.ts                     # Virtuals Protocol agent manifest
    register.ts                     # One-time registration script
  seller/
    offerings/veronica/
      security-bounty/
        offering.json               # ACP marketplace listing
        handlers.ts                 # Job handler
```

## Payment

All earnings flow to your ACP agent wallet on Base chain. No bank details, no Stripe, no personal info stored. Check balance:

```bash
acp wallet balance
```
