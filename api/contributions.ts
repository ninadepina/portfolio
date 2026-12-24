const query = `
  query ($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`;

type GitHubResponse = {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: {
            contributionDays: {
              date: string;
              contributionCount: number;
              contributionLevel: string;
            }[];
          }[];
        };
      };
    } | null;
  };
  errors?: { message: string }[];
};

const levels: Record<string, number> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

export default {
  async fetch(): Promise<Response> {
    const token = process.env.GITHUB_TOKEN;
    const username = process.env.GITHUB_USERNAME;

    if (!token || !username) {
      return Response.json({ error: 'GitHub token is missing.' }, { status: 500 });
    }

    const to = new Date();
    const from = new Date(to);

    from.setDate(from.getDate() - 26 * 7);

    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables: {
          username: username,
          from: from.toISOString(),
          to: to.toISOString(),
        },
      }),
    });

    if (!response.ok) {
      return Response.json(
        { error: 'Failed to fetch GitHub contributions.' },
        { status: response.status },
      );
    }

    const result: GitHubResponse = await response.json();

    const calendar = result.data?.user?.contributionsCollection.contributionCalendar;

    if (result.errors || !calendar) {
      return Response.json({ error: 'Could not retrieve GitHub contributions.' }, { status: 502 });
    }

    const days = calendar.weeks
      .flatMap(week => week.contributionDays)
      .slice(-26 * 7)
      .map(({ date, contributionCount, contributionLevel }) => ({
        date,
        count: contributionCount,
        level: levels[contributionLevel] ?? 0,
      }));

    return Response.json(
      {
        total: calendar.totalContributions,
        days,
      },
      {
        headers: {
          'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400',
        },
      },
    );
  },
};
