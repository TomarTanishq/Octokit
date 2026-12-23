import { octokit, parseRepoRef, githubError } from "./client";
import type { PullData, PullFile } from "../types";

async function fetchPull(repo: string, pullNumber: number) {
  const { owner, repo: repoName } = parseRepoRef(repo);
  try {
    const { data } = await octokit.request(
      "GET /repos/{owner}/{repo}/pulls/{pull_number}",
      {
        owner,
        repo: repoName,
        pull_number: pullNumber,
      }
    );
    return data;
  } catch (error) {
    throw githubError(error, `/repos/${repo}/pulls/${pullNumber}`);
  }
}

export async function getPullFiles(
  repo: string,
  pullNumber: number
): Promise<PullFile[]> {
  const { owner, repo: repoName } = parseRepoRef(repo);
  try {
    const pullFiles = await octokit.paginate(
      "GET /repos/{owner}/{repo}/pulls/{pull_number}/files",
      {
        owner,
        repo: repoName,
        pull_number: pullNumber,
        per_page: 100,
      }
    );

    return pullFiles.map((file) => ({
      filename: file.filename,
      status: file.status,
      patch: file.patch,
    }));
  } catch (error) {
    throw githubError(error, `/repos/${repo}/pulls/${pullNumber}/files`);
  }
}

export async function getPull(
  repo: string,
  pullNumber: number
): Promise<PullData> {
  const pull = await fetchPull(repo, pullNumber);
  const files = await getPullFiles(repo, pullNumber);

  return {
    number: pullNumber,
    title: pull.title ?? "",
    body: pull.body ?? "",
    merged: Boolean(pull.merged_at),
    mergeCommitSha: pull.merge_commit_sha ?? null,
    baseSha: pull.base.sha ?? "",
    files,
    htmlUrl: pull.html_url ?? "",
  };
}