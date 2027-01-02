import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { AICodePercentageSyncer } from "../ai-code-percentage.syncer";
import { createMockDataSink, type MockDataSink } from "./test-fixtures";

const REPO_URL = "https://github.com/duyet/monorepo";
const OWNER = "duyet";
const REPO = "monorepo";

interface CommitNode {
  oid: string;
  abbreviatedOid: string;
  date: string;
}

function makeCommitNode({
  oid,
  abbreviatedOid,
  date,
}: CommitNode): Record<string, unknown> {
  return {
    oid,
    abbreviatedOid,
    url: `https://api.github.com/repos/${OWNER}/${REPO}/commits/${oid}`,
    message: "feat: something",
    messageHeadline: "feat: something",
    messageBody: "",
    author: {
      name: "Duyet Le",
      email: "me@duyet.net",
      date,
    },
    committer: {
      name: "Duyet Le",
      email: "me@duyet.net",
      date,
    },
    additions: 10,
    deletions: 2,
    changedFiles: 1,
    pushedDate: date,
    committedDate: date,
    authoredDate: date,
    parents: { edges: [] },
    authors: {
      nodes: [
        { name: "Duyet Le", email: "me@duyet.net" },
        { name: "Bot", email: "bot@users.noreply.github.com" },
      ],
    },
  };
}

const REPOS_RESPONSE = {
  data: {
    user: {
      repositories: {
        pageInfo: { hasNextPage: false, endCursor: null },
        edges: [
          { node: { name: REPO, pushedAt: "2026-01-03T00:00:00Z" } },
          { node: { name: "stale", pushedAt: "2025-01-01T00:00:00Z" } },
        ],
      },
    },
  },
};

function commitsResponse(nodes: Array<ReturnType<typeof makeCommitNode>>) {
  return {
    data: {
      repository: {
        url: REPO_URL,
        defaultBranchRef: {
          target: {
            history: {
              pageInfo: { hasNextPage: false, endCursor: null },
              edges: nodes.map((node) => ({ node })),
            },
          },
        },
      },
    },
  };
}

function mockGraphql(nodes: Array<ReturnType<typeof makeCommitNode>>) {
  return vi.spyOn(global, "fetch").mockImplementation((_input, init) => {
    const body = JSON.parse(String((init as RequestInit).body));
    const payload = body.query.includes("repositories(")
      ? REPOS_RESPONSE
      : commitsResponse(nodes);

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(payload),
    } as unknown as Response);
  });
}

describe("AICodePercentageSyncer", () => {
  let sink: MockDataSink;

  beforeEach(() => {
    sink = createMockDataSink();
    vi.stubEnv("GITHUB_TOKEN", "ghp_test");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  // Only daily totals are stored: one row per (day, owner), split into AI and
  // human commits, so the free storage limit holds years of history.
  test("stores one total per day and owner", async () => {
    const human = makeCommitNode({
      oid: "33333333",
      abbreviatedOid: "3333333",
      date: "2026-01-02T09:00:00Z",
    });
    // Only the git author: `authors` always lists them, so they must not count
    human.authors = { nodes: [{ name: "Duyet Le", email: "me@duyet.net" }] };
    mockGraphql([
      makeCommitNode({
        oid: "11111111",
        abbreviatedOid: "1111111",
        date: "2026-01-02T03:04:05Z",
      }),
      human,
      makeCommitNode({
        oid: "22222222",
        abbreviatedOid: "2222222",
        date: "2026-01-03T03:04:06Z",
      }),
    ]);

    const result = await new AICodePercentageSyncer(sink, OWNER).sync({
      startDate: new Date("2026-01-02T00:00:00Z"),
    });

    expect(result.success).toBe(true);
    const [dataset, rows] = sink.write.mock.calls[0];
    expect(dataset).toBe("ai-percentage");
    expect(rows.map((row: { key: string }) => row.key)).toEqual([
      "2026-01-02|duyet",
      "2026-01-03|duyet",
    ]);
    expect(rows[0].data).toMatchObject({
      ai_commits: 1,
      ai_lines_added: 10,
      human_commits: 1,
      human_lines_added: 10,
      repo_count: 1,
      total_commits: 2,
      total_lines_added: 20,
    });
  });

  test("asks for whole days, so a re-sync cannot shrink a stored day", async () => {
    const fetchSpy = mockGraphql([]);

    await new AICodePercentageSyncer(sink, OWNER).sync({
      startDate: new Date("2026-01-02T17:30:00Z"),
    });

    const bodies = fetchSpy.mock.calls.map(([, init]) =>
      String((init as RequestInit).body)
    );
    expect(bodies.join("\n")).toContain("2026-01-02T00:00:00Z");
    // A repo not pushed in the window is not asked for commits.
    expect(bodies.join("\n")).not.toContain('"name":"stale"');
  });

  // A partial day would replace the stored total with a smaller one.
  test("fails without writing when GitHub answers with an error", async () => {
    vi.spyOn(global, "fetch").mockImplementation(async () =>
      Response.json({ errors: [{ message: "rate limited" }] })
    );
    vi.spyOn(
      AICodePercentageSyncer.prototype as unknown as { sleep: () => unknown },
      "sleep"
    ).mockResolvedValue(undefined);

    const result = await new AICodePercentageSyncer(sink, OWNER).sync({});

    expect(result.success).toBe(false);
    expect(sink.write).not.toHaveBeenCalled();
  });

  test("fails the sync without writing when no GitHub token is set", async () => {
    vi.stubEnv("GITHUB_TOKEN", undefined);
    vi.stubEnv("GH_TOKEN", undefined);

    const result = await new AICodePercentageSyncer(sink, OWNER).sync({
      dryRun: true,
    });

    expect(result.success).toBe(false);
    expect(result.errors[0]?.message).toContain("GITHUB_TOKEN");
    expect(result.recordsInserted).toBe(0);
    expect(sink.write).not.toHaveBeenCalled();
  });
});
