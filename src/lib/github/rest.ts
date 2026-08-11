import { isValidGitHubUsername } from "@/lib/utils";
import type {
  GitHubRateLimit,
  GitHubUserPublic,
  ProfileRepoStatus,
  RepoSummary,
} from "@/types/github";
import { githubRequest, type GitHubResult } from "./client";
import type { GitHubErrorContext } from "./errors";
import {
  mapRawRepoToRepoSummary,
  mapRawUserToGitHubUserPublic,
  type RawGitHubRepo,
  type RawGitHubUser,
} from "./mappers";

export class InvalidGitHubIdentifierError extends Error {}

function assertValidUsername(value: string): void {
  if (!isValidGitHubUsername(value)) {
    throw new InvalidGitHubIdentifierError(
      `"${value}" is not a valid GitHub username.`,
    );
  }
}

/**
 * Validated path builders — every path segment is checked against the
 * GitHub username format (FR-U1, via the existing isValidGitHubUsername
 * utility) before being interpolated into a request path. Combined with
 * client.ts's fixed base URL, this is the app's SSRF mitigation: no
 * unvalidated user input ever reaches a request URL.
 */

export function buildUserPath(username: string): string {
  assertValidUsername(username);
  return `/users/${username}`;
}

export function buildUserReposPath(username: string): string {
  assertValidUsername(username);
  return `/users/${username}/repos`;
}

/**
 * Owner and repo are both validated against the username format. This
 * app only ever queries the profile-repo pattern (owner === repo ===
 * username, per FR-PR1), so the username validator is intentionally
 * reused here rather than introducing a separate, looser repo-name
 * validator for a case this app doesn't otherwise need.
 */
export function buildRepoPath(owner: string, repo: string): string {
  assertValidUsername(owner);
  assertValidUsername(repo);
  return `/repos/${owner}/${repo}`;
}

/** GET request against the GitHub REST API using a validated path. */
export function githubGet<T>(
  path: string,
  context: GitHubErrorContext,
): Promise<GitHubResult<T>> {
  return githubRequest<T>({ path, context, init: { method: "GET" } });
}

/**
 * Fetches a public GitHub user profile (`GET /users/{username}`) and
 * maps the raw response to GitHubUserPublic.
 */
export async function getPublicUser(
  username: string,
): Promise<GitHubResult<GitHubUserPublic>> {
  const result = await githubGet<RawGitHubUser>(buildUserPath(username), {
    resource: "user",
    username,
  });

  if (!result.success) {
    return result;
  }

  return {
    success: true,
    data: mapRawUserToGitHubUserPublic(result.data),
    headers: result.headers,
  };
}

export interface GetPublicReposOptions {
  /** GitHub's own sort parameter. */
  sort?: "created" | "updated" | "pushed" | "full_name";
  direction?: "asc" | "desc";
  /** Maps to GitHub's `per_page` query param. */
  perPage?: number;
  page?: number;
  /**
   * Narrows the mapped result to the top N repos by stars or by last
   * updated, applied client-side after fetching.
   */
  topN?: {
    count: number;
    by: "stars" | "updated";
  };
}

function sortRepos(
  repos: RepoSummary[],
  by: "stars" | "updated",
): RepoSummary[] {
  const sorted = [...repos];

  if (by === "stars") {
    sorted.sort((a, b) => b.stargazersCount - a.stargazersCount);
  } else {
    sorted.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }

  return sorted;
}

/**
 * Fetches a user's public repositories and maps each raw repository
 * to RepoSummary.
 */
export async function getPublicRepos(
  username: string,
  options: GetPublicReposOptions = {},
): Promise<GitHubResult<RepoSummary[]>> {
  const { sort, direction, perPage, page, topN } = options;

  const params = new URLSearchParams();

  if (sort) params.set("sort", sort);
  if (direction) params.set("direction", direction);
  if (perPage) params.set("per_page", String(perPage));
  if (page) params.set("page", String(page));

  const basePath = buildUserReposPath(username);
  const query = params.toString();
  const path = query ? `${basePath}?${query}` : basePath;

  const result = await githubGet<RawGitHubRepo[]>(path, {
    resource: "user",
    username,
  });

  if (!result.success) {
    return result;
  }

  let repos = result.data.map(mapRawRepoToRepoSummary);

  if (topN) {
    repos = sortRepos(repos, topN.by).slice(0, topN.count);
  }

  return {
    success: true,
    data: repos,
    headers: result.headers,
  };
}

/**
 * Checks whether the user's profile repository ({username}/{username})
 * exists and whether it has a README.
 *
 * FR-PR1:
 *   GET /repos/{username}/{username}
 *   GET /repos/{username}/{username}/readme
 *
 * Missing repository:
 *   { exists: false, hasReadme: false }
 *
 * Missing README:
 *   { exists: true, hasReadme: false }
 */
export async function getProfileRepoStatus(
  username: string,
): Promise<GitHubResult<ProfileRepoStatus>> {
  const repoPath = buildRepoPath(username, username);

  const repoResult = await githubGet<RawGitHubRepo>(repoPath, {
    resource: "repo",
    owner: username,
    repo: username,
  });

  if (!repoResult.success) {
    if (repoResult.error.code === "REPO_NOT_FOUND") {
      return {
        success: true,
        data: {
          exists: false,
          hasReadme: false,
        },
        headers: new Headers(),
      };
    }

    return repoResult;
  }

  const readmeResult = await githubGet<unknown>(`${repoPath}/readme`, {
    resource: "repo",
    owner: username,
    repo: username,
  });

  if (!readmeResult.success) {
    if (readmeResult.error.code === "REPO_NOT_FOUND") {
      return {
        success: true,
        data: {
          exists: true,
          hasReadme: false,
        },
        headers: repoResult.headers,
      };
    }

    return readmeResult;
  }

  return {
    success: true,
    data: {
      exists: true,
      hasReadme: true,
    },
    headers: readmeResult.headers,
  };
}

/**
 * Raw response shape returned by GET /rate_limit.
 *
 * Only the core rate-limit resource is modeled because this app's
 * monitoring requirement only needs the core API quota.
 */
interface RawGitHubRateLimitResponse {
  resources: {
    core: {
      limit: number;
      remaining: number;
      used: number;
      reset: number;
    };
  };
}

/**
 * Maps GitHub's /rate_limit response to the app's narrower
 * GitHubRateLimit type.
 */
function mapRawRateLimitToGitHubRateLimit(
  raw: RawGitHubRateLimitResponse,
): GitHubRateLimit {
  return {
    limit: raw.resources.core.limit,
    remaining: raw.resources.core.remaining,
    used: raw.resources.core.used,
    resetAt: raw.resources.core.reset,
  };
}

/**
 * Fetches the authenticated/unauthenticated GitHub API rate limit.
 *
 * GET /rate_limit
 *
 * This helper is intended for server-side monitoring/logging only.
 * Authentication is handled centrally by client.ts, and the token
 * itself is never returned or logged by this function.
 */
export async function getRateLimit(): Promise<GitHubResult<GitHubRateLimit>> {
  const result = await githubGet<RawGitHubRateLimitResponse>("/rate_limit", {
    resource: "user",
    username: "rate_limit",
  });

  if (!result.success) {
    return result;
  }

  return {
    success: true,
    data: mapRawRateLimitToGitHubRateLimit(result.data),
    headers: result.headers,
  };
}