import type { GitHubApiError } from "@/types/github";
import {
  mapHttpStatusToGitHubError,
  mapNetworkErrorToGitHubError,
  type GitHubErrorContext,
} from "./errors";

// Enforce server-only usage without adding a dependency: this module
// reads GITHUB_TOKEN, which must never reach the client bundle
// (NFR-SEC1). If this ever gets imported into client code, fail loudly
// at import time rather than silently leaking the token.
if (typeof window !== "undefined") {
  throw new Error(
    "src/lib/github/client.ts must only be imported on the server. " +
      "GITHUB_TOKEN must never be exposed to the client bundle.",
  );
}

/** Fixed, non-overridable API host — no caller can direct a request elsewhere. */
export const GITHUB_API_BASE_URL = "https://api.github.com";

const GITHUB_API_VERSION = "2022-11-28";

export type GitHubResult<T> =
  | { success: true; data: T; headers: Headers }
  | { success: false; error: GitHubApiError };

function getGitHubToken(): string | undefined {
  return process.env.GITHUB_TOKEN;
}

function buildHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  headers.set("Accept", "application/vnd.github+json");
  headers.set("X-GitHub-Api-Version", GITHUB_API_VERSION);

  const token = getGitHubToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return headers;
}

interface GithubRequestOptions {
  /**
   * Path relative to GITHUB_API_BASE_URL — must start with "/".
   * Never a full URL: this is what prevents a request from ever
   * targeting a host other than api.github.com.
   */
  path: string;

  /** Used by error mapping to distinguish USER_NOT_FOUND vs REPO_NOT_FOUND on a 404. */
  context: GitHubErrorContext;

  init?: RequestInit;
}

/**
 * Low-level GitHub REST request. Fixed base URL, required headers,
 * server-only token — all enforced here so every caller gets them
 * automatically. Failures (HTTP error status or network failure) are
 * mapped to the typed GitHubApiError union (Task 3.1) rather than
 * thrown, so callers always get a GitHubResult to branch on.
 */
export async function githubRequest<T>({
  path,
  context,
  init,
}: GithubRequestOptions): Promise<GitHubResult<T>> {
  if (!path.startsWith("/")) {
    throw new Error(`githubRequest: "path" must start with "/", got "${path}"`);
  }

  const url = `${GITHUB_API_BASE_URL}${path}`;

  let response: Response;

  try {
    response = await fetch(url, {
      ...init,
      headers: buildHeaders(init?.headers),
    });
  } catch (err) {
    return {
      success: false,
      error: mapNetworkErrorToGitHubError(err),
    };
  }

  if (!response.ok) {
    return {
      success: false,
      error: mapHttpStatusToGitHubError({
        status: response.status,
        context,
        headers: response.headers,
      }),
    };
  }

  const data = (await response.json()) as T;

  return {
    success: true,
    data,
    headers: response.headers,
  };
}