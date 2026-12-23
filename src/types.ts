export interface Fixture{
    id?: string;
    repo: string;
    pr: number
    issue?: number;
    notes?: string;
}

export interface IssueData{
    number: number;
    title: string;
    body: string;
    comments: string[];
    htmlUrl: string;
}

export interface PullFile{
    filename: string;
    status: "added" | "modified" | "removed" | "renamed" | string;
    patch?: string | undefined;
}

export interface PullData{
    number: number;
    title: string;
    body: string;
    merged: boolean;
    mergeCommitSha: string | null;
    baseSha: string;
    files: PullFile[];
    htmlUrl: string;
}

export interface FileDoc{
    path: string;
    content: string;
    lines: string[];
    tokens: string[];
    tokenCount: number;
    sizeBytes: number;
    isTest: boolean;
    isGenerated: boolean;
}

export interface QuerySignals {
  text: string;
  terms: Map<string, number>;
  identifiers: string[];
  paths: string[];
}

export interface Candidate {
  path: string;
  score: number;
  startLine: number;
  endLine: number;
  snippet: string;
  matched: string[];
  reason: string;
}

export interface Metrics {
  recallAt5: number;
  precisionAt5: number;
  mrr: number;
  hitsAt5: number;
}

export interface FixtureResult {
  fixture: Fixture;
  issue?: IssueData;
  pull?: PullData;
  snapshotSha?: string;
  candidates: Candidate[];
  expectedFiles: string[];
  metrics: Metrics;
  error?: string;
}
