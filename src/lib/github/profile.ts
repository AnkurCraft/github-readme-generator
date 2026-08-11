import type {
  GitHubApiError,
  ProfileBundle,
  ProfileRepoStatus,
  RepoSummary,
} from "@/types/github";
import type { GitHubResult } from "./client";
import { getPinnedRepos } from "./graphql";
import { aggregateLanguageStats } from "./mappers";
import {
  getProfileRepoStatus,
  getPublicRepos,
  getPublicUser,
} from "./rest";
import {
  getCache,
  setCache,
} from "@/lib/cache/redis";

const USER_CACHE_TTL_SECONDS = 300;
const REPOS_CACHE_TTL_SECONDS = 300;
const PROFILE_REPO_CACHE_TTL_SECONDS = 300;
const NEGATIVE_CACHE_TTL_SECONDS = 60;

interface CachedError {
  kind: "error";
  error: GitHubApiError;
}

interface CachedValue<T> {
  kind: "value";
  data: T;
}

type CacheEntry<T> = CachedValue<T> | CachedError;

function userCacheKey(username: string): string {
  return `github:user:${username.toLowerCase()}`;
}

function reposCacheKey(username: string): string {
  return `github:repos:${username.toLowerCase()}`;
}

function profileRepoCacheKey(username: string): string {
  return `github:profile-repo:${username.toLowerCase()}`;
}

function isCachedError<T>(
  entry: CacheEntry<T>,
): entry is CachedError {
  return entry.kind === "error";
}

function cachedErrorResult<T>(
  entry: CachedError,
): GitHubResult<T> {
  return {
    success: false,
    error: entry.error,
  };
}

/**
 * Fetches and assembles all GitHub data required to generate a profile.
 *
 * Task 3.9 / 3.11:
 * - Public user profile
 * - Public repositories
 * - Language statistics
 * - Profile repository status
 * - Pinned repositories
 * - Read-through caching for user, repositories, and profile repo
 * - Negative caching for 404 responses
 */
export async function getProfileBundle(
  username: string,
): Promise<GitHubResult<ProfileBundle>> {
  const normalizedUsername = username.toLowerCase();

  const [
    userResult,
    reposResult,
    profileRepoResult,
    pinnedReposResult,
  ] = await Promise.all([
    getCachedUser(username, normalizedUsername),
    getCachedRepos(username, normalizedUsername),
    getCachedProfileRepo(username, normalizedUsername),
    getPinnedRepos(username),
  ]);

  if (!userResult.success) {
    return userResult;
  }

  if (!reposResult.success) {
    return reposResult;
  }

  if (!profileRepoResult.success) {
    return profileRepoResult;
  }

  if (!pinnedReposResult.success) {
    return pinnedReposResult;
  }

  const languages = aggregateLanguageStats(reposResult.data);

  return {
    success: true,
    data: {
      user: userResult.data,
      repos: reposResult.data,
      languages,
      profileRepo: profileRepoResult.data,
      pinnedRepos: pinnedReposResult.data,
    },
    headers: userResult.headers,
  };
}

async function getCachedUser(
  username: string,
  normalizedUsername: string,
): Promise<GitHubResult<Awaited<ReturnType<typeof getPublicUser>> extends GitHubResult<infer T> ? T : never>> {
  const key = userCacheKey(normalizedUsername);

  const cached = await getCache<CacheEntry<Awaited<ReturnType<typeof getPublicUser>> extends GitHubResult<infer T> ? T : never>>(
    key,
  );

  if (cached) {
    if (isCachedError(cached)) {
      return cachedErrorResult(cached);
    }

    return {
      success: true,
      data: cached.data,
      headers: new Headers(),
    };
  }

  const result = await getPublicUser(username);

  if (result.success) {
    await setCache(
      key,
      {
        kind: "value",
        data: result.data,
      },
      USER_CACHE_TTL_SECONDS,
    );
  } else if (result.error.code === "USER_NOT_FOUND") {
    await setCache(
      key,
      {
        kind: "error",
        error: result.error,
      },
      NEGATIVE_CACHE_TTL_SECONDS,
    );
  }

  return result;
}

async function getCachedRepos(
  username: string,
  normalizedUsername: string,
): Promise<GitHubResult<RepoSummary[]>> {
  const key = reposCacheKey(normalizedUsername);

  const cached = await getCache<CacheEntry<RepoSummary[]>>(key);

  if (cached) {
    if (isCachedError(cached)) {
      return cachedErrorResult(cached);
    }

    return {
      success: true,
      data: cached.data,
      headers: new Headers(),
    };
  }

  const result = await getPublicRepos(username, {
    sort: "updated",
    direction: "desc",
    perPage: 100,
    page: 1,
  });

  if (result.success) {
    await setCache(
      key,
      {
        kind: "value",
        data: result.data,
      },
      REPOS_CACHE_TTL_SECONDS,
    );
  } else if (result.error.code === "USER_NOT_FOUND") {
    await setCache(
      key,
      {
        kind: "error",
        error: result.error,
      },
      NEGATIVE_CACHE_TTL_SECONDS,
    );
  }

  return result;
}

async function getCachedProfileRepo(
  username: string,
  normalizedUsername: string,
): Promise<GitHubResult<ProfileRepoStatus>> {
  const key = profileRepoCacheKey(normalizedUsername);

  const cached = await getCache<CacheEntry<ProfileRepoStatus>>(key);

  if (cached) {
    if (isCachedError(cached)) {
      return cachedErrorResult(cached);
    }

    return {
      success: true,
      data: cached.data,
      headers: new Headers(),
    };
  }

  const result = await getProfileRepoStatus(username);

  if (result.success) {
    await setCache(
      key,
      {
        kind: "value",
        data: result.data,
      },
      PROFILE_REPO_CACHE_TTL_SECONDS,
    );
  } else if (result.error.code === "REPO_NOT_FOUND") {
    await setCache(
      key,
      {
        kind: "value",
        data: {
          exists: false,
          hasReadme: false,
        },
      },
      NEGATIVE_CACHE_TTL_SECONDS,
    );
  }

  return result;
}