import type {
  GitHubApiError,
  GitHubNetworkError,
  GitHubUnknownError,
} from "@/types/github";

/** Which kind of resource was being requested when a 404 occurred. */
export type GitHubErrorResource = "user" | "repo";

interface MapUserContext {
  resource: "user";
  username: string;
}

interface MapRepoContext {
  resource: "repo";
  owner: string;
  repo: string;
}

export type GitHubErrorContext = MapUserContext | MapRepoContext;

interface MapHttpErrorOptions {
  status: number;
  context: GitHubErrorContext;
  /** Response headers, if available, used to distinguish rate-limit 403s and read Retry-After. */
  headers?: Headers | Record<string, string>;
  /** Optional human-readable message override; a sensible default is used otherwise. */
  message?: string;
}

function getHeader(
  headers: Headers | Record<string, string> | undefined,
  name: string,
): string | null {
  if (!headers) return null;

  if (headers instanceof Headers) {
    return headers.get(name);
  }

  const key = Object.keys(headers).find(
    (k) => k.toLowerCase() === name.toLowerCase(),
  );

  return key ? headers[key] ?? null : null;
}

function parseRetryAfter(
  headers: Headers | Record<string, string> | undefined,
): number | undefined {
  const retryAfter = getHeader(headers, "retry-after");

  if (retryAfter !== null) {
    const seconds = Number(retryAfter);

    if (!Number.isNaN(seconds)) {
      return seconds;
    }
  }

  const resetAt = getHeader(headers, "x-ratelimit-reset");

  if (resetAt !== null) {
    const resetSeconds = Number(resetAt);

    if (!Number.isNaN(resetSeconds)) {
      const nowSeconds = Math.floor(Date.now() / 1000);
      return Math.max(0, resetSeconds - nowSeconds);
    }
  }

  return undefined;
}

function isRateLimitSignal(
  headers: Headers | Record<string, string> | undefined,
): boolean {
  const remaining = getHeader(headers, "x-ratelimit-remaining");

  if (remaining !== null && Number(remaining) === 0) {
    return true;
  }

  return getHeader(headers, "retry-after") !== null;
}

/**
 * Maps an HTTP status code from a completed GitHub API response
 * to a typed GitHubApiError.
 */
export function mapHttpStatusToGitHubError({
  status,
  context,
  headers,
  message,
}: MapHttpErrorOptions): GitHubApiError {
  if (status === 404) {
    if (context.resource === "user") {
      return {
        code: "USER_NOT_FOUND",
        status: 404,
        username: context.username,
        message: message ?? `GitHub user "${context.username}" was not found.`,
      };
    }

    return {
      code: "REPO_NOT_FOUND",
      status: 404,
      owner: context.owner,
      repo: context.repo,
      message:
        message ??
        `Repository "${context.owner}/${context.repo}" was not found.`,
    };
  }

  if (status === 429) {
    return {
      code: "RATE_LIMITED",
      status: 429,
      retryAfter: parseRetryAfter(headers),
      message: message ?? "GitHub API rate limit exceeded.",
    };
  }

  if (status === 403) {
    if (isRateLimitSignal(headers)) {
      return {
        code: "RATE_LIMITED",
        status: 403,
        retryAfter: parseRetryAfter(headers),
        message: message ?? "GitHub API rate limit exceeded.",
      };
    }

    return {
      code: "FORBIDDEN",
      status: 403,
      message: message ?? "Access to this GitHub resource was forbidden.",
    };
  }

  return mapUnknownGitHubError(status, message);
}

/**
 * Maps a network-level failure to NETWORK_ERROR.
 */
export function mapNetworkErrorToGitHubError(
  error: unknown,
): GitHubNetworkError {
  return {
    code: "NETWORK_ERROR",
    message:
      error instanceof Error
        ? error.message
        : "A network error occurred while contacting GitHub.",
  };
}

/**
 * Fallback for status codes not covered by the known taxonomy.
 */
export function mapUnknownGitHubError(
  status?: number,
  message?: string,
): GitHubUnknownError {
  return {
    code: "UNKNOWN",
    status,
    message: message ?? "An unexpected error occurred while contacting GitHub.",
  };
}