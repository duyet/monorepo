import { BaseSyncer } from "../lib/base";
import type { SyncOptions } from "../lib/base/types";
import type { DataSink } from "../lib/data-sink";
import { isoDateOf } from "../lib/format";

interface GitHubCommit {
  repo: string;
  repo_url: string;
  sha: string;
  short_sha: string;
  commit_url: string;
  web_url: string;
  author_name: string;
  author_email: string;
  author_date: string;
  committer_name: string;
  committer_email: string;
  committer_date: string;
  message: string;
  message_headline: string;
  message_body: string;
  additions: number;
  deletions: number;
  changed_files: number;
  parents: string[];
  co_authors: Array<{
    name: string;
    email: string;
  }>;
  signature_exists: boolean;
  signature_valid: boolean;
  signature_method: string | null;
  committed_date: string;
  authored_date: string;
  pushed_date: string | null;
}

/** One day of one owner's commits. */
interface DailyRecord {
  date: string;
  owner: string;
  total_commits: number;
  human_commits: number;
  ai_commits: number;
  total_lines_added: number;
  human_lines_added: number;
  ai_lines_added: number;
  repo_count: number;
}

const AI_MESSAGE_MARKERS = [
  "[bot]",
  "[auto]",
  "[ci]",
  "dependabot",
  "renovate",
];

export function isAiCommit(commit: {
  co_authors: unknown[];
  author_email: string;
  message: string;
}): boolean {
  const message = commit.message.toLowerCase();
  return (
    commit.co_authors.length > 0 ||
    commit.author_email.endsWith("@users.noreply.github.com") ||
    AI_MESSAGE_MARKERS.some((marker) => message.includes(marker))
  );
}

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";

/**
 * A commit as `fetchAllCommits` returns it, tagged with the owner it was
 * fetched under. This is the type that travels from `fetchFromApi` to
 * `transform` — the syncer used to re-shape these into a synthetic GraphQL
 * envelope on the way out and re-parse it on the way in, which lost the repo
 * name in `repository.url` and recomputed `web_url` from it.
 */
type FetchedCommit = GitHubCommit & { repo_owner: string };

const REPO_COMMIT_QUERY = `
  query($owner: String!, $name: String!, $after: String, $since: GitTimestamp) {
    repository(owner: $owner, name: $name) {
      url
      defaultBranchRef {
        target {
          ... on Commit {
            history(first: 100, after: $after, since: $since) {
              pageInfo {
                hasNextPage
                endCursor
              }
              edges {
                node {
                  oid: sha
                  abbreviatedOid
                  url
                  message
                  messageHeadline
                  messageBody
                  author {
                    name
                    email
                    date
                  }
                  committer {
                    name
                    email
                    date
                  }
                  signature {
                    exists
                    valid
                    method
                  }
                  additions
                  deletions
                  changedFiles
                  pushedDate
                  committedDate
                  authoredDate
                  parents(first: 10) {
                    edges {
                      node {
                        oid
                      }
                    }
                  }
                  coAuthors(first: 10) {
                    edges {
                      node {
                        name
                        email
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

export class AICodePercentageSyncer extends BaseSyncer<
  FetchedCommit,
  DailyRecord
> {
  private owners: string[];

  constructor(sink: DataSink, owner?: string | string[]) {
    super(sink, "ai-code-percentage");

    if (owner) {
      this.owners = Array.isArray(owner) ? owner : [owner];
    } else {
      // Support multiple owners from environment variable (comma-separated)
      const ownersEnv =
        process.env.GITHUB_USERNAMES || process.env.GITHUB_USERNAME || "duyet";
      this.owners = ownersEnv.split(",").map((o) => o.trim());
    }
  }

  protected override readonly retentionDays = 1095;

  protected getDataset(): string {
    return "ai-percentage";
  }

  protected getKey(record: DailyRecord): string {
    return `${record.date}|${record.owner}`;
  }

  protected async fetchFromApi(options: SyncOptions): Promise<FetchedCommit[]> {
    const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
    if (!token) {
      throw new Error(
        "GITHUB_TOKEN or GH_TOKEN environment variable is required"
      );
    }

    // From the start of that day: totals replace the stored day, so a partial
    // day would shrink it.
    const since = options.startDate
      ? `${isoDateOf(options.startDate)}T00:00:00Z`
      : undefined;

    this.logger.info(
      `Fetching commits for ${this.owners.length} users: ${this.owners.join(", ")}${since ? ` since ${since}` : ""}`
    );

    // Fetch repos and commits for all owners
    const allCommits: FetchedCommit[] = [];

    for (const currentOwner of this.owners) {
      this.logger.info(`Fetching repositories for ${currentOwner}...`);

      const repos = await this.fetchAllRepos(token, currentOwner);

      if (repos.length === 0) {
        this.logger.warn(`No repositories found for ${currentOwner}`);
        continue;
      }

      this.logger.info(
        `Processing ${repos.length} repositories for ${currentOwner}`
      );

      // Process repos in batches to avoid overwhelming the API
      const batchSize = 10;
      const commitsByRepo: Map<string, GitHubCommit[]> = new Map();

      for (let i = 0; i < repos.length; i += batchSize) {
        const batch = repos.slice(i, i + batchSize);
        this.logger.info(
          `Fetching commits from batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(repos.length / batchSize)} for ${currentOwner}`
        );

        for (const repo of batch) {
          const commits = await this.fetchAllCommits(
            token,
            repo,
            since,
            currentOwner
          );
          commitsByRepo.set(repo, commits);

          if (commits.length > 0) {
            this.logger.debug(
              `Fetched ${commits.length} commits from ${currentOwner}/${repo}`
            );
          }
        }

        // Rate limit delay between batches
        if (i + batchSize < repos.length) {
          await this.sleep(2000);
        }
      }

      // Flatten commits with repo names and owner
      for (const [repo, commits] of commitsByRepo.entries()) {
        allCommits.push(
          ...commits.map((c) => ({ ...c, repo, repo_owner: currentOwner }))
        );
      }
    }

    this.logger.info(`Total commits fetched: ${allCommits.length}`);

    // Handed to `transform` as-is. The commits already carry every field the
    // record needs — including the per-repo `web_url` that
    // `fetchAllCommits` builds from the repository's own url — so there is
    // nothing to re-shape.
    return allCommits;
  }

  private async fetchAllRepos(token: string, owner: string): Promise<string[]> {
    const repos: string[] = [];
    let after: string | null = null;

    const reposQuery = `
      query($login: String!, $after: String) {
        user(login: $login) {
          repositories(first: 100, after: $after, ownerAffiliations: OWNER) {
            pageInfo {
              hasNextPage
              endCursor
            }
            edges {
              node {
                name
                url
              }
            }
          }
        }
      }
    `;

    try {
      do {
        const response = await this.withRetry(() =>
          this.graphqlRequest(token, reposQuery, { login: owner, after })
        );

        const repoNodes = response.data?.user?.repositories?.edges || [];

        for (const edge of repoNodes) {
          repos.push(edge.node.name);
        }

        const pageInfo = response.data?.user?.repositories?.pageInfo;
        after = pageInfo?.hasNextPage ? pageInfo.endCursor : null;

        if (after) {
          await this.sleep(1000);
        }
      } while (after);

      this.logger.info(`Found ${repos.length} repositories for ${owner}`);
    } catch (error) {
      // A partial list would replace stored days with smaller totals.
      this.logger.error("Failed to fetch repositories", error);
      throw error;
    }

    return repos;
  }

  /**
   * Single GitHub GraphQL transport shared by every query in this syncer:
   * identical headers, identical non-OK handling. Retry policy is the
   * caller's (`this.withRetry`), so attempt counts are unchanged.
   */
  private async graphqlRequest(
    token: string,
    query: string,
    variables: Record<string, unknown>
  ): Promise<any> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "User-Agent": "data-sync-app",
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables }),
    });

    if (!res.ok) {
      throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
    }

    const body = (await res.json()) as { errors?: { message: string }[] };
    if (body.errors?.length) {
      throw new Error(`GitHub API error: ${body.errors[0].message}`);
    }
    return body;
  }

  private async fetchAllCommits(
    token: string,
    repoName: string,
    since?: string,
    owner?: string
  ): Promise<GitHubCommit[]> {
    const commits: GitHubCommit[] = [];
    let after: string | null = null;
    let pageCount = 0;
    const MAX_PAGES = 100; // Increased for backfill
    const currentOwner = owner || this.owners[0];

    do {
      const response = await this.withRetry(() =>
        this.graphqlRequest(token, REPO_COMMIT_QUERY, {
          owner: currentOwner,
          name: repoName,
          after,
          since,
        })
      );

      const edges =
        response.data?.repository?.defaultBranchRef?.target?.history?.edges ||
        [];

      if (edges.length === 0) {
        break;
      }

      const repoUrl =
        response.data?.repository?.url ||
        `https://github.com/${currentOwner}/${repoName}`;

      for (const edge of edges) {
        const node = edge.node;
        commits.push({
          repo: repoName,
          repo_url: repoUrl,
          sha: node.oid,
          short_sha: node.abbreviatedOid,
          commit_url: node.url,
          web_url: `${repoUrl}/commit/${node.abbreviatedOid}`,
          message: node.message,
          message_headline: node.messageHeadline,
          message_body: node.messageBody || "",
          author_name: node.author.name,
          author_email: node.author.email,
          author_date: node.author.date,
          committer_name: node.committer.name,
          committer_email: node.committer.email,
          committer_date: node.committer.date,
          additions: node.additions,
          deletions: node.deletions,
          changed_files: node.changedFiles,
          parents: node.parents.edges.map((e: any) => e.node.oid),
          co_authors: node.coAuthors.edges.map((e: any) => ({
            name: e.node.name,
            email: e.node.email,
          })),
          signature_exists: node.signature?.exists || false,
          signature_valid: node.signature?.valid || false,
          signature_method: node.signature?.method || null,
          committed_date: node.committedDate,
          authored_date: node.authoredDate,
          pushed_date: node.pushedDate,
        });
      }

      const pageInfo =
        response.data?.repository?.defaultBranchRef?.target?.history?.pageInfo;

      after = pageInfo?.hasNextPage ? pageInfo.endCursor : null;
      pageCount++;

      // Rate limit delay
      await this.sleep(200);
    } while (after !== null && pageCount < MAX_PAGES);

    return commits;
  }

  protected async transform(data: FetchedCommit[]): Promise<DailyRecord[]> {
    const days = new Map<string, DailyRecord & { repos: Set<string> }>();

    for (const commit of data) {
      const date = isoDateOf(new Date(commit.committed_date));
      const id = `${date}|${commit.repo_owner}`;
      let day = days.get(id);
      if (!day) {
        day = {
          ai_commits: 0,
          ai_lines_added: 0,
          date,
          human_commits: 0,
          human_lines_added: 0,
          owner: commit.repo_owner,
          repo_count: 0,
          repos: new Set<string>(),
          total_commits: 0,
          total_lines_added: 0,
        };
        days.set(id, day);
      }

      const kind = isAiCommit(commit) ? "ai" : "human";
      day.total_commits += 1;
      day[`${kind}_commits`] += 1;
      day.total_lines_added += commit.additions;
      day[`${kind}_lines_added`] += commit.additions;
      day.repos.add(commit.repo);
    }

    this.logger.info(
      `Aggregated ${data.length} commits into ${days.size} days`
    );
    return [...days.values()].map(({ repos, ...day }) => ({
      ...day,
      repo_count: repos.size,
    }));
  }
}
