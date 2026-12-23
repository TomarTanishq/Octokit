import { Octokit, RequestError } from "octokit";

const token = process.env.GITHUB_TOKEN?.trim();

export const octokit = new Octokit({
    ...(token ? { auth: token } : {}),
    userAgent: "spike-octokit",
})

export interface RepoRef {
    owner: string;
    repo: string;
}

export function parseRepoRef(repoRef: string): RepoRef {
    const [owner, repo] = repoRef.split("/");
    if (!owner || !repo) {
        throw new Error(
            `Invalid repo ref: ${repoRef} (expected format: owner/repo)`
        );
    }
    return { owner, repo };
}

function getStatus(error: unknown): number | undefined {
    if (error instanceof RequestError) {
        return error.status;
    }
    if (typeof error === "object" && error !== null && "status" in error) {
        const { status } = error as { status?: unknown };
        return typeof status === "number" && Number.isFinite(status)
            ? status
            : undefined;
    }
    return undefined;
}

function getMessage(error: unknown): string {
    if (error instanceof Error) return error.message;
    if (typeof error === "string") return error
    if (
        typeof error === "object" && error !== null && "message" in error &&
        typeof (error as { message: string }).message === "string"
    ) {
        return (error as { message: string }).message;
    }
    return String(error);
}

function isRateLimitError(error: unknown, status: number | undefined): boolean {
    if (status === 429) return true;
    if (status !== 403) return false;

    if (error instanceof RequestError) {
        const remaining = error.response?.headers?.["x-ratelimit-remaining"];
        if (remaining === "0") return true;
    }
    return getMessage(error).toLowerCase().includes("rate limit");
}


export function githubError(error: unknown, path: string): Error {
    const status = getStatus(error);
    const message = getMessage(error);

    let formatted: string;

    if (isRateLimitError(error, status)) {
        formatted = `GitHub API rate limit exceeded while accessing ${path}: ${message}`;
    } else if (status === 403) {
        formatted = `GitHub API access forbidden while accessing ${path}: ${message}`;
    } else if (status === 404) {
        formatted = `GitHub API resource not found while accessing ${path}: ${message}`;
    } else if (status === 401) {
        formatted = `GitHub API authentication failed while accessing ${path}: ${message}`;
    } else if (status !== undefined) {
        formatted = `GitHub API error (status ${status}) while accessing ${path}: ${message}`;
    } else {
        formatted = `GitHub request failed while accessing ${path}: ${message} (status: ${status})`;
    }
    return new Error(
        formatted, { cause: error }
    )
}