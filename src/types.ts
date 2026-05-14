export type BountyPlatform = 'issuehunt' | 'algora' | 'gitcoin';

export interface Bounty {
  id: string;
  platform: BountyPlatform;
  title: string;
  description: string;
  amountUSD: number;
  currency: string;
  repoOwner: string;
  repoName: string;
  repoUrl: string;
  issueNumber: number;
  issueUrl: string;
  labels: string[];
  language?: string;
  claimUrl?: string;
}

export interface RepoFile {
  path: string;
  content: string;
  language: string;
}

export interface SecurityFinding {
  file: string;
  line?: number;
  issue: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  fix: string;
  cwe?: string;
}

export interface AnalysisResult {
  canFix: boolean;
  findings: SecurityFinding[];
  patchFiles: PatchFile[];
  explanation: string;
}

export interface PatchFile {
  path: string;
  originalContent: string;
  patchedContent: string;
}

export interface PRResult {
  prUrl: string;
  prNumber: number;
  branch: string;
  sha: string;
}

export interface BountyWorkResult {
  bountyId: string;
  platform: BountyPlatform;
  success: boolean;
  prResult?: PRResult;
  earningsUSD?: number;
  error?: string;
}

export interface ACPJob {
  jobId: string;
  requirements: Record<string, unknown>;
  buyerAddress: string;
}
