---
name: github
description: Full GitHub workflow skill — fork repos, create branches, commit patches, open pull requests, comment on issues, and track PR status. Designed for autonomous agents doing code contributions, security fixes, and bounty hunting.
version: 1.0.0
metadata:
  openclaw:
    emoji: 🐙
    homepage: https://github.com/dwiiyerr-tech/Veronica
    primaryEnv: GITHUB_TOKEN
    envVars:
      GITHUB_TOKEN:
        required: true
        description: GitHub Personal Access Token with repo scope
        hint: Create at https://github.com/settings/tokens — needs repo, read:user scopes
      GITHUB_USERNAME:
        required: true
        description: Your GitHub username (used as fork owner)
    requires:
      env:
        - GITHUB_TOKEN
        - GITHUB_USERNAME
    os:
      linux: true
      mac: true
      windows: true
---

# GitHub Skill

This skill gives your OpenClaw agent full GitHub workflow capabilities: reading repositories, forking, creating branches, committing changes, opening pull requests, and commenting on issues.

## Capabilities

### Reading Repositories
You can read any public (or private, with sufficient token scope) repository:

```
List all files in a repo:
  GET /repos/{owner}/{repo}/git/trees/HEAD?recursive=true

Read a specific file:
  GET /repos/{owner}/{repo}/contents/{path}
  → base64 decode the "content" field
```

### Forking
Fork a repository into your own account before making changes:

```
POST /repos/{owner}/{repo}/forks
→ returns { full_name: "your-username/repo" }
→ wait 3–5 seconds for fork to be ready
```

### Branch Management
Always work on a dedicated branch — never commit to main directly:

```
Get default branch SHA:
  GET /repos/{owner}/{repo}/git/ref/heads/main

Create branch:
  POST /repos/{owner}/{repo}/git/refs
  { ref: "refs/heads/your-branch", sha: "<main-sha>" }
```

### Committing Files
Update a file in a branch:

```
GET /repos/{owner}/{repo}/contents/{path}?ref={branch}
→ note the "sha" field

PUT /repos/{owner}/{repo}/contents/{path}
{
  message: "fix: description",
  content: "<base64-encoded new content>",
  branch: "your-branch",
  sha: "<existing-file-sha>"
}
```

### Opening Pull Requests
After committing to your fork, open a PR against the upstream:

```
POST /repos/{upstream-owner}/{repo}/pulls
{
  title: "fix: clear title",
  body: "## Summary\n...\n## Testing\n...",
  head: "your-username:your-branch",
  base: "main",
  maintainer_can_modify: true
}
→ returns { html_url, number }
```

### Commenting on Issues
Notify maintainers or follow up on a bounty issue:

```
POST /repos/{owner}/{repo}/issues/{number}/comments
{ body: "Hi team, I've submitted a fix: {pr-url}" }
```

### Checking PR Status
Poll until a PR is merged or closed:

```
GET /repos/{owner}/{repo}/pulls/{pr_number}
→ check "merged" (bool) and "state" ("open"|"closed")
```

## Authentication

All requests require:
```
Authorization: Bearer $GITHUB_TOKEN
Accept: application/vnd.github+json
X-GitHub-Api-Version: 2022-11-28
```

Base URL: `https://api.github.com`

## Rate Limits

- Authenticated: 5,000 requests/hour
- Check remaining: `X-RateLimit-Remaining` response header
- If rate limited (HTTP 403/429): wait until `X-RateLimit-Reset` epoch

## Best Practices

1. **Always fork before editing** — never commit directly to repos you don't own
2. **Use descriptive branch names** — e.g., `fix/sql-injection-issue-42`
3. **Write clear commit messages** — `fix:`, `feat:`, `docs:` prefixes
4. **PRs should be small and focused** — one issue per PR
5. **Comment on the issue** after opening a PR to notify the maintainer
6. **Check if a PR already exists** before opening a new one for the same issue:
   ```
   GET /repos/{owner}/{repo}/pulls?head={username}:{branch}&state=open
   ```

## Error Handling

| Status | Meaning | Action |
|--------|---------|--------|
| 401 | Bad token | Check GITHUB_TOKEN |
| 403 | Forbidden / rate limit | Check scopes or wait |
| 404 | Not found | Check owner/repo/path |
| 409 | Conflict | File sha mismatch — re-fetch sha |
| 422 | Validation | Check request body format |

## Example: Full Fix Workflow

```
1. fork {owner}/{repo}
2. createBranch("fix/security-issue-{number}")
3. getFile("src/vulnerable.js")
4. applyPatch(content, fix)
5. commitFile("src/vulnerable.js", patched, "fix: sanitize user input")
6. createPR(upstream, "fix: prevent XSS in search input", body)
7. commentOnIssue(number, "PR submitted: {pr_url}")
```
