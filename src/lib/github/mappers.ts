import type {
  GitHubUserPublic,
  LanguageStat,
  RepoSummary,
} from "@/types/github";

/**
 * Raw shape of GitHub's `GET /users/{username}` response, narrowed to
 * only the fields this app maps into GitHubUserPublic.
 */
export interface RawGitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  name: string | null;
  bio: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  twitter_username: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  created_at: string;
}

/**
 * Maps GitHub's raw REST user response to the app's internal
 * GitHubUserPublic type.
 */
export function mapRawUserToGitHubUserPublic(
  raw: RawGitHubUser,
): GitHubUserPublic {
  return {
    login: raw.login,
    id: raw.id,
    avatarUrl: raw.avatar_url,
    name: raw.name,
    bio: raw.bio,
    company: raw.company,
    blog: raw.blog,
    location: raw.location,
    twitterUsername: raw.twitter_username,
    publicRepos: raw.public_repos,
    followers: raw.followers,
    following: raw.following,
    htmlUrl: raw.html_url,
    createdAt: raw.created_at,
  };
}

/**
 * Raw shape of a single repository object returned by
 * `GET /users/{username}/repos`.
 */
export interface RawGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  updated_at: string;
}

/**
 * Maps a raw GitHub REST repository response to RepoSummary.
 *
 * `isPinned` is intentionally not set here. It is populated only by
 * the GraphQL pinned-repository flow.
 */
export function mapRawRepoToRepoSummary(
  raw: RawGitHubRepo,
): RepoSummary {
  return {
    id: raw.id,
    name: raw.name,
    fullName: raw.full_name,
    htmlUrl: raw.html_url,
    description: raw.description,
    language: raw.language,
    stargazersCount: raw.stargazers_count,
    forksCount: raw.forks_count,
    topics: raw.topics,
    updatedAt: raw.updated_at,
  };
}

/**
 * Aggregates repository primary-language data into language statistics.
 *
 * This uses repository count as a heuristic because the current REST
 * repository data contains each repository's primary language, but not
 * the number of lines of code written in each language.
 *
 * Repositories with no detected primary language are ignored.
 *
 * Results are sorted from highest repository count to lowest.
 */
export function aggregateLanguageStats(
  repos: RepoSummary[],
): LanguageStat[] {
  const counts = new Map<string, number>();

  for (const repo of repos) {
    const language = repo.language?.trim();

    if (!language) {
      continue;
    }

    counts.set(language, (counts.get(language) ?? 0) + 1);
  }

  const total = Array.from(counts.values()).reduce(
    (sum, count) => sum + count,
    0,
  );

  if (total === 0) {
    return [];
  }

  return Array.from(counts.entries())
    .map(([language, value]) => ({
      language,
      value,
      percentage: (value / total) * 100,
    }))
    .sort((a, b) => {
      if (b.value !== a.value) {
        return b.value - a.value;
      }

      return a.language.localeCompare(b.language);
    });
}