import { describe, expect, it } from "vitest";
import {
  aggregateLanguageStats,
  mapRawRepoToRepoSummary,
  mapRawUserToGitHubUserPublic,
  type RawGitHubRepo,
  type RawGitHubUser,
} from "@/lib/github/mappers";

describe("GitHub mappers", () => {
  describe("mapRawUserToGitHubUserPublic", () => {
    it("maps a complete GitHub user response to the public user model", () => {
      const rawUser: RawGitHubUser = {
        login: "octocat",
        id: 1,
        avatar_url: "https://github.com/images/error/octocat_happy.gif",
        name: "The Octocat",
        bio: "GitHub mascot",
        company: "@github",
        blog: "https://github.blog",
        location: "San Francisco",
        twitter_username: "github",
        public_repos: 8,
        followers: 5000,
        following: 9,
        html_url: "https://github.com/octocat",
        created_at: "2011-01-25T18:44:36Z",
      };

      expect(mapRawUserToGitHubUserPublic(rawUser)).toEqual({
        login: "octocat",
        id: 1,
        avatarUrl: "https://github.com/images/error/octocat_happy.gif",
        name: "The Octocat",
        bio: "GitHub mascot",
        company: "@github",
        blog: "https://github.blog",
        location: "San Francisco",
        twitterUsername: "github",
        publicRepos: 8,
        followers: 5000,
        following: 9,
        htmlUrl: "https://github.com/octocat",
        createdAt: "2011-01-25T18:44:36Z",
      });
    });

    it("preserves null values for optional profile fields", () => {
      const rawUser: RawGitHubUser = {
        login: "minimal-user",
        id: 123,
        avatar_url: "https://example.com/avatar.png",
        name: null,
        bio: null,
        company: null,
        blog: null,
        location: null,
        twitter_username: null,
        public_repos: 0,
        followers: 0,
        following: 0,
        html_url: "https://github.com/minimal-user",
        created_at: "2024-01-01T00:00:00Z",
      };

      const result = mapRawUserToGitHubUserPublic(rawUser);

      expect(result.name).toBeNull();
      expect(result.bio).toBeNull();
      expect(result.company).toBeNull();
      expect(result.blog).toBeNull();
      expect(result.location).toBeNull();
      expect(result.twitterUsername).toBeNull();
      expect(result.publicRepos).toBe(0);
      expect(result.followers).toBe(0);
      expect(result.following).toBe(0);
    });
  });

  describe("mapRawRepoToRepoSummary", () => {
    it("maps a complete GitHub repository response", () => {
      const rawRepo: RawGitHubRepo = {
        id: 1001,
        name: "my-project",
        full_name: "octocat/my-project",
        html_url: "https://github.com/octocat/my-project",
        description: "A sample project",
        language: "TypeScript",
        stargazers_count: 125,
        forks_count: 20,
        topics: ["typescript", "nextjs", "github"],
        updated_at: "2026-08-01T12:00:00Z",
      };

      expect(mapRawRepoToRepoSummary(rawRepo)).toEqual({
        id: 1001,
        name: "my-project",
        fullName: "octocat/my-project",
        htmlUrl: "https://github.com/octocat/my-project",
        description: "A sample project",
        language: "TypeScript",
        stargazersCount: 125,
        forksCount: 20,
        topics: ["typescript", "nextjs", "github"],
        updatedAt: "2026-08-01T12:00:00Z",
      });
    });

    it("preserves null description and language values", () => {
      const rawRepo: RawGitHubRepo = {
        id: 1002,
        name: "empty-repo",
        full_name: "octocat/empty-repo",
        html_url: "https://github.com/octocat/empty-repo",
        description: null,
        language: null,
        stargazers_count: 0,
        forks_count: 0,
        topics: [],
        updated_at: "2026-08-02T12:00:00Z",
      };

      const result = mapRawRepoToRepoSummary(rawRepo);

      expect(result.description).toBeNull();
      expect(result.language).toBeNull();
      expect(result.topics).toEqual([]);
      expect(result.stargazersCount).toBe(0);
      expect(result.forksCount).toBe(0);
    });

    it("does not set isPinned in the REST mapper", () => {
      const rawRepo: RawGitHubRepo = {
        id: 1003,
        name: "pinned-test",
        full_name: "octocat/pinned-test",
        html_url: "https://github.com/octocat/pinned-test",
        description: "Testing pinned state",
        language: "JavaScript",
        stargazers_count: 50,
        forks_count: 5,
        topics: [],
        updated_at: "2026-08-03T12:00:00Z",
      };

      const result = mapRawRepoToRepoSummary(rawRepo);

      expect(result.isPinned).toBeUndefined();
    });
  });

  describe("aggregateLanguageStats", () => {
    it("aggregates repository languages using repository count", () => {
      const repos = [
        {
          id: 1,
          name: "repo-one",
          fullName: "user/repo-one",
          htmlUrl: "https://github.com/user/repo-one",
          description: null,
          language: "TypeScript",
          stargazersCount: 10,
          forksCount: 1,
          topics: [],
          updatedAt: "2026-08-01T00:00:00Z",
        },
        {
          id: 2,
          name: "repo-two",
          fullName: "user/repo-two",
          htmlUrl: "https://github.com/user/repo-two",
          description: null,
          language: "TypeScript",
          stargazersCount: 20,
          forksCount: 2,
          topics: [],
          updatedAt: "2026-08-02T00:00:00Z",
        },
        {
          id: 3,
          name: "repo-three",
          fullName: "user/repo-three",
          htmlUrl: "https://github.com/user/repo-three",
          description: null,
          language: "Python",
          stargazersCount: 30,
          forksCount: 3,
          topics: [],
          updatedAt: "2026-08-03T00:00:00Z",
        },
        {
          id: 4,
          name: "repo-four",
          fullName: "user/repo-four",
          htmlUrl: "https://github.com/user/repo-four",
          description: null,
          language: "JavaScript",
          stargazersCount: 40,
          forksCount: 4,
          topics: [],
          updatedAt: "2026-08-04T00:00:00Z",
        },
      ];

      expect(aggregateLanguageStats(repos)).toEqual([
        {
          language: "TypeScript",
          value: 2,
          percentage: 50,
        },
        {
          language: "JavaScript",
          value: 1,
          percentage: 25,
        },
        {
          language: "Python",
          value: 1,
          percentage: 25,
        },
      ]);
    });

    it("ignores repositories without a detected language", () => {
      const repos = [
        {
          id: 1,
          name: "typescript-repo",
          fullName: "user/typescript-repo",
          htmlUrl: "https://github.com/user/typescript-repo",
          description: null,
          language: "TypeScript",
          stargazersCount: 1,
          forksCount: 0,
          topics: [],
          updatedAt: "2026-08-01T00:00:00Z",
        },
        {
          id: 2,
          name: "no-language",
          fullName: "user/no-language",
          htmlUrl: "https://github.com/user/no-language",
          description: null,
          language: null,
          stargazersCount: 1,
          forksCount: 0,
          topics: [],
          updatedAt: "2026-08-01T00:00:00Z",
        },
      ];

      expect(aggregateLanguageStats(repos)).toEqual([
        {
          language: "TypeScript",
          value: 1,
          percentage: 100,
        },
      ]);
    });

    it("ignores whitespace-only language values", () => {
      const repos = [
        {
          id: 1,
          name: "repo-one",
          fullName: "user/repo-one",
          htmlUrl: "https://github.com/user/repo-one",
          description: null,
          language: "   ",
          stargazersCount: 0,
          forksCount: 0,
          topics: [],
          updatedAt: "2026-08-01T00:00:00Z",
        },
        {
          id: 2,
          name: "repo-two",
          fullName: "user/repo-two",
          htmlUrl: "https://github.com/user/repo-two",
          description: null,
          language: "Python",
          stargazersCount: 0,
          forksCount: 0,
          topics: [],
          updatedAt: "2026-08-01T00:00:00Z",
        },
      ];

      expect(aggregateLanguageStats(repos)).toEqual([
        {
          language: "Python",
          value: 1,
          percentage: 100,
        },
      ]);
    });

    it("returns an empty array when there are no repositories", () => {
      expect(aggregateLanguageStats([])).toEqual([]);
    });

    it("returns an empty array when no repository has a language", () => {
      const repos = [
        {
          id: 1,
          name: "repo-one",
          fullName: "user/repo-one",
          htmlUrl: "https://github.com/user/repo-one",
          description: null,
          language: null,
          stargazersCount: 0,
          forksCount: 0,
          topics: [],
          updatedAt: "2026-08-01T00:00:00Z",
        },
      ];

      expect(aggregateLanguageStats(repos)).toEqual([]);
    });

    it("sorts equal language counts alphabetically", () => {
      const repos = [
        {
          id: 1,
          name: "typescript-repo",
          fullName: "user/typescript-repo",
          htmlUrl: "https://github.com/user/typescript-repo",
          description: null,
          language: "TypeScript",
          stargazersCount: 0,
          forksCount: 0,
          topics: [],
          updatedAt: "2026-08-01T00:00:00Z",
        },
        {
          id: 2,
          name: "javascript-repo",
          fullName: "user/javascript-repo",
          htmlUrl: "https://github.com/user/javascript-repo",
          description: null,
          language: "JavaScript",
          stargazersCount: 0,
          forksCount: 0,
          topics: [],
          updatedAt: "2026-08-01T00:00:00Z",
        },
      ];

      expect(aggregateLanguageStats(repos)).toEqual([
        {
          language: "JavaScript",
          value: 1,
          percentage: 50,
        },
        {
          language: "TypeScript",
          value: 1,
          percentage: 50,
        },
      ]);
    });
  });
});