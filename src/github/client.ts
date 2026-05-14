import { Octokit } from '@octokit/rest';
import { config } from '../config.js';
import { RepoFile } from '../types.js';

export const octokit = new Octokit({ auth: config.github.token });

export async function getRepoFiles(
  owner: string,
  repo: string,
  maxFiles = 30
): Promise<RepoFile[]> {
  const { data: tree } = await octokit.git.getTree({
    owner,
    repo,
    tree_sha: 'HEAD',
    recursive: 'true',
  });

  const codeExtensions = /\.(js|ts|jsx|tsx|py|go|rs|java|php|rb|cs|cpp|c|h)$/i;
  const candidates = (tree.tree ?? [])
    .filter((f) => f.type === 'blob' && codeExtensions.test(f.path ?? ''))
    .slice(0, maxFiles);

  const files: RepoFile[] = [];
  for (const file of candidates) {
    try {
      const { data } = await octokit.repos.getContent({
        owner,
        repo,
        path: file.path!,
      });
      if ('content' in data && typeof data.content === 'string') {
        files.push({
          path: file.path!,
          content: Buffer.from(data.content, 'base64').toString('utf-8'),
          language: extToLanguage(file.path!),
        });
      }
    } catch {
      // Skip unreadable files
    }
  }
  return files;
}

export async function forkRepo(owner: string, repo: string): Promise<string> {
  const { data } = await octokit.repos.createFork({ owner, repo });
  // GitHub creates fork async; wait briefly
  await sleep(3000);
  return data.full_name;
}

export async function createBranch(
  owner: string,
  repo: string,
  branch: string
): Promise<string> {
  const { data: ref } = await octokit.git.getRef({
    owner,
    repo,
    ref: 'heads/main',
  }).catch(() =>
    octokit.git.getRef({ owner, repo, ref: 'heads/master' })
  );

  const sha = ref.object.sha;
  await octokit.git.createRef({
    owner,
    repo,
    ref: `refs/heads/${branch}`,
    sha,
  });
  return sha;
}

export async function commitFilePatch(
  owner: string,
  repo: string,
  branch: string,
  path: string,
  content: string,
  message: string
): Promise<void> {
  const { data: existing } = await octokit.repos.getContent({
    owner,
    repo,
    path,
    ref: branch,
  });

  const sha = 'sha' in existing ? existing.sha : undefined;

  await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path,
    message,
    content: Buffer.from(content).toString('base64'),
    branch,
    sha,
  });
}

export async function createPR(
  upstreamOwner: string,
  upstreamRepo: string,
  forkOwner: string,
  branch: string,
  title: string,
  body: string
): Promise<{ url: string; number: number }> {
  const { data } = await octokit.pulls.create({
    owner: upstreamOwner,
    repo: upstreamRepo,
    title,
    body,
    head: `${forkOwner}:${branch}`,
    base: 'main',
    maintainer_can_modify: true,
  });
  return { url: data.html_url, number: data.number };
}

export async function commentOnIssue(
  owner: string,
  repo: string,
  issueNumber: number,
  body: string
): Promise<void> {
  await octokit.issues.createComment({ owner, repo, issue_number: issueNumber, body });
}

export async function getIssueBody(
  owner: string,
  repo: string,
  issueNumber: number
): Promise<string> {
  const { data } = await octokit.issues.get({ owner, repo, issue_number: issueNumber });
  return data.body ?? '';
}

function extToLanguage(path: string): string {
  const ext = path.split('.').pop()?.toLowerCase() ?? '';
  const map: Record<string, string> = {
    js: 'JavaScript', ts: 'TypeScript', jsx: 'JavaScript', tsx: 'TypeScript',
    py: 'Python', go: 'Go', rs: 'Rust', java: 'Java', php: 'PHP',
    rb: 'Ruby', cs: 'C#', cpp: 'C++', c: 'C', h: 'C',
  };
  return map[ext] ?? 'Unknown';
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
