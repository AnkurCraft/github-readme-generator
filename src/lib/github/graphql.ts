import type { RepoSummary } from "@/types/github";
import type { GitHubResult } from "./client";
import { getPublicRepos } from "./rest";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";

const PINNED_REPOSITORIES_QUERY = `
  query PinnedRepositories($login: String!, $first: Int!) {
    user(login: $login) {
      pinnedItems(first: $first, types: REPOSITORY) {
        nodes {
          ... on Repository {
            id
            name
            nameWithOwner
            url
            description
            primaryLanguage {
              name
            }
            stargazerCount
            forkCount
            repositoryTopics(first: 20) {
              nodes {
                topic {
                  name
                }
              }
            }
            updatedAt
          }
        }
      }
    }
  }
`;

interface GraphQLTopicNode {
  topic: {
    name: string;
  };
}

interface GraphQLRepository {
  id: string;
  name: string;
  nameWithOwner: string;
  url: string;
  description: string | null;
  primaryLanguage: {
    name: string;
  } | null;
  stargazerCount: number;
  forkCount: number;
  repositoryTopics: {
    nodes: GraphQLTopicNode[];
  };
  updatedAt: string;
}

interface GraphQLPinnedItems {
  nodes: Array<GraphQLRepository | null>;
}

interface GraphQLUser {
  pinnedItems: GraphQLPinnedItems;
}

interface GraphQLResponse {
  data?: {
    user: GraphQLUser | null;
  };
  errors?: Array<{
    message: string;
  }>;
}

function getGitHubToken(): string | undefined {
  return process.env.GITHUB_TOKEN;
}

function mapGraphQLRepoToRepoSummary(
  repo: GraphQLRepository,
): RepoSummary {
  return {
    id: Number.parseInt(repo.id.split("/").pop() ?? "0", 10),
    name: repo.name,
    fullName: repo.nameWithOwner,
    htmlUrl: repo.url,
    description: repo.description,
    language: repo.primaryLanguage?.name ?? null,
    stargazersCount: repo.stargazerCount,
    forksCount: repo.forkCount,
    topics: repo.repositoryTopics.nodes.map(
      (node) => node.topic.name,
    ),
    updatedAt: repo.updatedAt,
    isPinned: true,
  };
}

/**
 * Fetches a user's pinned repositories through GitHub GraphQL.
 *
 * GitHub exposes pinned repositories through the GraphQL API rather
 * than the normal REST repository-list endpoint.
 *
 * If GraphQL fails for any reason, this function falls back to the
 * REST repository list as required by PRD §13.2.
 *
 * The REST fallback cannot know which repositories are actually
 * pinned, so those repositories are returned with isPinned undefined.
 */
export async function getPinnedRepos(
  username: string,
  first = 6,
): Promise<GitHubResult<RepoSummary[]>> {
  const token = getGitHubToken();

  if (!token) {
    return getRestFallback(username);
  }

  let response: Response;

  try {
    response = await fetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({
        query: PINNED_REPOSITORIES_QUERY,
        variables: {
          login: username,
          first,
        },
      }),
    });
  } catch {
    return getRestFallback(username);
  }

  if (!response.ok) {
    return getRestFallback(username);
  }

  let payload: GraphQLResponse;

  try {
    payload = (await response.json()) as GraphQLResponse;
  } catch {
    return getRestFallback(username);
  }

  if (
    payload.errors &&
    payload.errors.length > 0
  ) {
    return getRestFallback(username);
  }

  if (!payload.data?.user) {
    return getRestFallback(username);
  }

  const repos = payload.data.user.pinnedItems.nodes
    .filter(
      (repo): repo is GraphQLRepository => repo !== null,
    )
    .map(mapGraphQLRepoToRepoSummary);

  return {
    success: true,
    data: repos,
    headers: response.headers,
  };
}

/**
 * REST fallback required by PRD §13.2.
 *
 * We request the user's repositories ordered by updated date and
 * return the first six. REST cannot identify pinned repositories,
 * so isPinned remains undefined.
 */
async function getRestFallback(
  username: string,
): Promise<GitHubResult<RepoSummary[]>> {
  return getPublicRepos(username, {
    sort: "updated",
    direction: "desc",
    perPage: 6,
    page: 1,
  });
}