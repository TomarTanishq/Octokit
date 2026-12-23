import { octokit, parseRepoRef, githubError } from "./client";
import type { IssueData } from "../types";

// export async function getIssue(repo: string, issueNumber: number): Promise<IssueData> {
//     const { owner, repo: repoName } = parseRepoRef(repo);
//     try {
//         const issue = await octokit.request(
//             "GET /repos/{owner}/{repo}/issues/{issue_number}",
//             {
//                 owner,
//                 repo: repoName,
//                 issue_number: issueNumber,
//             }
//         );

//         return {
//             number: issue.data.number,
//             title: issue.data.title,
//             body: issue.data.body || "",
//             comments: (await getIssueComments(repo, issueNumber)).slice(-3),
//             htmlUrl: issue.data.html_url,
//         }
//     }
//     catch (error) {
//         throw githubError(error, repo)
//     }
// }

async function fetchIssue(repo: string, issueNumber: number) {
    const { owner, repo: repoName } = parseRepoRef(repo)
    try {
        const { data } = await octokit.request(
            "GET /repos/{owner}/{repo}/issues/{issue_number}", {
            owner,
            repo: repoName,
            issue_number: issueNumber
        }
        );
        return data
    } catch (error) {
        throw githubError(error, `/repos/${repo}/issues/${issueNumber}`)
    }
}

export async function getIssue(repo: string, issueNumber: number): Promise<IssueData> {
    const issue = await fetchIssue(repo, issueNumber)

    if (issue.pull_request) {
        throw new Error(`${repo}#${issueNumber} is a pull request, not an issue`)
    }

    const comments = await getIssueComments(repo, issueNumber);

    return {
        number: issueNumber,
        title: issue.title ?? "",
        body: issue.body ?? "",
        comments: comments.slice(-3),
        htmlUrl: issue.html_url ?? ""
    };
}

export async function getIssueComments(repo: string, issueNumber: number): Promise<string[]> {
    const { owner, repo: repoName } = parseRepoRef(repo);
    try {
        const comments = await octokit.paginate(
            "GET /repos/{owner}/{repo}/issues/{issue_number}/comments",
            {
                owner,
                repo: repoName,
                per_page: 100,
                issue_number: issueNumber
            }
        )
        return comments.map(comment => comment.body || "");

    } catch (error) {
        throw githubError(error, `/repos/${repo}/issues/${issueNumber}/comments`);
    }
}