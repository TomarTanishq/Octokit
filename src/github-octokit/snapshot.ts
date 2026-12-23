import { octokit, parseRepoRef } from "./client";
import type { PullData } from "../types";

export async function resolveSnapshotSha(repo: string, pull: PullData): Promise<string> {
    const mergeSha = pull.mergeCommitSha;
    if (!mergeSha) return pull.baseSha;

    const { owner, repo: repoName } = parseRepoRef(repo);
    try {
        const { data } = await octokit.request("GET /repos/{owner}/{repo}/commits/{ref}", {
            owner,
            repo: repoName,
            ref: mergeSha
        })
        return data.parents[0]?.sha ?? pull.baseSha;
    } catch {
        return pull.baseSha
    }
}