type GitHubEvent = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string };
  payload: {
    action?: string;
    ref?: string;
    head?: string;
    commits?: { message: string }[];
    pull_request?: {
      title: string;
      merged?: boolean;
      html_url: string;
    };
    issue?: {
      title: string;
      html_url: string;
    };
  };
};

type ActivityItem = {
  id: string;
  kind: 'merged' | 'opened' | 'push';
  title: string;
  detail: string;
  url: string;
  repo?: string;
  sha?: string;
};

const truncate = (text: string, max = 110): string =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

const toItem = (event: GitHubEvent): ActivityItem | null => {
  const { type, payload, repo, id } = event;
  const repoUrl = `https://github.com/${repo.name}`;

  if (type === 'PullRequestEvent' && payload.pull_request) {
    const pr = payload.pull_request;

    if (payload.action === 'closed' && pr.merged) {
      return {
        id,
        kind: 'merged',
        title: `Merged PR in ${repo.name}`,
        detail: truncate(pr.title),
        url: pr.html_url,
      };
    }

    if (payload.action === 'opened') {
      return {
        id,
        kind: 'opened',
        title: `Opened PR in ${repo.name}`,
        detail: truncate(pr.title),
        url: pr.html_url,
      };
    }
  }

  if (type === 'IssuesEvent' && payload.action === 'opened' && payload.issue) {
    return {
      id,
      kind: 'opened',
      title: `Opened issue in ${repo.name}`,
      detail: truncate(payload.issue.title),
      url: payload.issue.html_url,
    };
  }

  if (type === 'PushEvent') {
    const message = payload.commits?.at(-1)?.message.split('\n')[0];
    const branch = payload.ref?.replace('refs/heads/', '') ?? 'main';

    return {
      id,
      kind: 'push',
      title: `Pushed to ${repo.name}`,
      detail: truncate(message ?? `Branch ${branch}`),
      url: payload.head ? `${repoUrl}/commit/${payload.head}` : repoUrl,
      repo: repo.name,
      sha: payload.head,
    };
  }

  return null;
};

export default {
  async fetch(): Promise<Response> {
    const username = process.env.GITHUB_USERNAME;

    if (!username) {
      return Response.json({ error: 'GitHub username is missing.' }, { status: 500 });
    }

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'portfolio',
    };

    // The token is optional for public data, but it gives a higher rate limit.
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }

    // Fetch up to 300 GitHub events across 3 pages.
    const responses = await Promise.all(
      [1, 2, 3].map(page =>
        fetch(`https://api.github.com/users/${username}/events/public?per_page=100&page=${page}`, {
          headers,
        }),
      ),
    );

    if (!responses[0].ok) {
      return Response.json(
        { error: 'Failed to fetch GitHub activity.' },
        { status: responses[0].status },
      );
    }

    const events: GitHubEvent[] = (
      await Promise.all(
        responses.map(async res => (res.ok ? ((await res.json()) as GitHubEvent[]) : [])),
      )
    ).flat();

    // Sort events from newest to oldest.
    events.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    // Convert events and keep the latest 3 supported activities.
    const items: ActivityItem[] = [];

    for (const event of events) {
      const item = toItem(event);
      if (!item) continue;

      items.push(item);

      if (items.length === 3) break;
    }

    // Fetch full commit messages for push events.
    await Promise.all(
      items.map(async item => {
        if (item.kind !== 'push' || !item.sha || !item.repo) return;

        const res = await fetch(`https://api.github.com/repos/${item.repo}/commits/${item.sha}`, {
          headers,
        });

        if (!res.ok) return;

        const data = (await res.json()) as {
          commit?: { message?: string };
        };

        const message = data.commit?.message?.split('\n')[0];

        if (message) {
          item.detail = truncate(message);
        }
      }),
    );

    return Response.json(
      { items },
      {
        headers: {
          'Cache-Control': 's-maxage=600, stale-while-revalidate=3600',
        },
      },
    );
  },
};
