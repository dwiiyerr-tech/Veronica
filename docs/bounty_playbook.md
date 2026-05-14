# Open-Source Security/Audit Bounty Playbook

## 1) Opportunity selection (small + mergeable)

Choose targets with all of the following:

- Public repository and active maintainer responses.
- SECURITY.md or clear vulnerability reporting instructions.
- Prior accepted fixes from external contributors.
- Explicit bounty terms (or public reward history).

Avoid targets with:

- No disclosure policy.
- Dormant maintenance.
- Broad, high-risk vulnerabilities requiring deep exploit development.

## 2) Scope and authorization checks

Before touching code:

- Confirm the issue is in scope (program policy text, tags, or rules).
- Confirm whether public PR is allowed or private report is required first.
- Keep a dated note of policy snapshot used for your decision.

## 3) Repro + minimal fix strategy

Use a narrow strategy to maximize merge probability:

- Reproduce issue with smallest failing case.
- Build a targeted fix (no unrelated refactors).
- Add/adjust tests that fail before and pass after.
- Keep commit history clean and easy to review.

## 4) Privacy-by-default payment handling

Never place payment data in:

- Pull requests
- Issue comments
- Commit messages
- Public gists

Use private channels for payout details only after acceptance.

## 5) Proof and verification loop

Create a proof bundle:

- Impact summary (what risk was mitigated)
- Repro steps (sanitized)
- Before/after test outputs
- Commit hash and PR URL
- Maintainer acknowledgment links

Verification loop:

1. Submit report/PR according to policy.
2. Answer maintainer questions quickly.
3. Provide extra repro artifacts if requested.
4. Confirm merge + release inclusion.
5. Submit payout claim with sanitized proof bundle.

## 6) Maintainer follow-up cadence

- Day 0: Open report/PR.
- Day 3-5: Friendly follow-up if no response.
- Day 7-10: Provide additional context or patch improvements.
- Day 14+: Escalate only per policy.

Keep tone concise, technical, and respectful.

## 7) Done criteria

Work is done only when all are true:

- Fix merged (or accepted equivalent).
- Upstream verification complete.
- Proof package archived locally.
- Payout path submitted per policy.
- Sensitive details never posted publicly.
