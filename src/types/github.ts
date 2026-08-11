/**
 * Types for GitHub REST/GraphQL API data as consumed by this app.
 *
 * These are intentionally narrower than GitHub's full API shapes —
 * only fields the generator actually uses are modeled (per FR-U2, §5.2).
 */

// ─── User ───────────────────────────────────────────────────────

/**
 * Public user profile fields (GET /users/{username}), per §5.2 data hydration.
 */
export interface GitHubUserPublic {
  login: string;
  id: number;
  avatarUrl: string;
  name: string | null;
  bio: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  twitterUsername: string | null;
  publicRepos: number;
  followers: number;
  following: number;
  htmlUrl: string;
  createdAt: string;
}

// ─── Repositories ───────────────────────────────────────────────

/**
 * A single public repository, trimmed to fields needed for section
 * pickers (FR-R1, FR-R3).
 */
export interface RepoSummary {
  id: number;
  name: string;
  fullName: string;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  topics: string[];
  updatedAt: string;
  isPinned?: boolean;
}

/**
 * Aggregated language breakdown for stats sections (FR-R2).
 */
export interface LanguageStat {
  language: string;
  value: number;
  percentage: number;
}

// ─── Profile repo detection ─────────────────────────────────────

/**
 * Result of checking for {username}/{username} and its README (FR-PR1).
 */
export interface ProfileRepoStatus {
  exists: boolean;
  hasReadme: boolean;
}

// ─── Profile bundle ─────────────────────────────────────────────

/**
 * Complete GitHub profile data assembled by the profile bundle
 * aggregator (Task 3.9).
 */
export interface ProfileBundle {
  user: GitHubUserPublic;
  repos: RepoSummary[];
  languages: LanguageStat[];
  profileRepo: ProfileRepoStatus;
  pinnedRepos: RepoSummary[];
}

// ─── Rate limit ──────────────────────────────────────────────────

/**
 * GET /rate_limit shape, used for server-side monitoring only
 * (NFR-SEC1: never logged with token).
 */
export interface GitHubRateLimit {
  limit: number;
  remaining: number;
  used: number;
  resetAt: number;
}

// ─── Error taxonomy (Task 3.1) ───────────────────────────────────

export type GitHubErrorCode =
  | "USER_NOT_FOUND"
  | "REPO_NOT_FOUND"
  | "RATE_LIMITED"
  | "FORBIDDEN"
  | "NETWORK_ERROR"
  | "UNKNOWN";

interface GitHubErrorBase {
  code: GitHubErrorCode;
  message: string;
  status?: number;
}

export interface GitHubUserNotFoundError extends GitHubErrorBase {
  code: "USER_NOT_FOUND";
  status: 404;
  username: string;
}

export interface GitHubRepoNotFoundError extends GitHubErrorBase {
  code: "REPO_NOT_FOUND";
  status: 404;
  owner: string;
  repo: string;
}

export interface GitHubRateLimitedError extends GitHubErrorBase {
  code: "RATE_LIMITED";
  status: 403 | 429;
  retryAfter?: number;
}

export interface GitHubForbiddenError extends GitHubErrorBase {
  code: "FORBIDDEN";
  status: 403;
}

export interface GitHubNetworkError extends GitHubErrorBase {
  code: "NETWORK_ERROR";
}

export interface GitHubUnknownError extends GitHubErrorBase {
  code: "UNKNOWN";
}

/**
 * Discriminated union over `code`, mapped from HTTP status in Task 3.1.
 */
export type GitHubApiError =
  | GitHubUserNotFoundError
  | GitHubRepoNotFoundError
  | GitHubRateLimitedError
  | GitHubForbiddenError
  | GitHubNetworkError
  | GitHubUnknownError;