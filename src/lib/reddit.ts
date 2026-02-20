import Snoowrap from "snoowrap";
import type { UserProfile, UserActivity } from "./types";

let client: Snoowrap | null = null;

export function getRedditClient(): Snoowrap {
  if (client) return client;

  const userAgent = process.env.REDDIT_USER_AGENT;
  const clientId = process.env.REDDIT_CLIENT_ID;
  const clientSecret = process.env.REDDIT_CLIENT_SECRET;
  const refreshToken = process.env.REDDIT_REFRESH_TOKEN;

  if (!userAgent || !clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Missing Reddit API credentials. Set REDDIT_USER_AGENT, REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET, and REDDIT_REFRESH_TOKEN in .env.local"
    );
  }

  client = new Snoowrap({
    userAgent,
    clientId,
    clientSecret,
    refreshToken,
  });

  // Sensible defaults for rate limiting
  client.config({
    requestDelay: 1000,
    continueAfterRatelimitError: true,
  });

  return client;
}

export async function fetchUserProfile(
  username: string
): Promise<UserProfile> {
  const reddit = getRedditClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const user: any = await (reddit.getUser(username).fetch() as Promise<any>);

  return {
    username,
    iconUrl: user.icon_img?.split("?")[0] ?? "",
    linkKarma: user.link_karma ?? 0,
    commentKarma: user.comment_karma ?? 0,
    totalKarma: (user.link_karma ?? 0) + (user.comment_karma ?? 0),
    createdUtc: user.created_utc ?? 0,
    isGold: user.is_gold ?? false,
    isMod: user.is_mod ?? false,
    isEmployee: user.is_employee ?? false,
    verified: user.has_verified_email ?? false,
    description: user.subreddit?.display_name
      ? user.subreddit.public_description ?? ""
      : "",
  };
}

export async function fetchUserActivity(
  username: string,
  limit = 10
): Promise<UserActivity[]> {
  const reddit = getRedditClient();
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const overview: any[] = await (reddit
    .getUser(username)
    .getOverview({ limit }) as Promise<any[]>);
  /* eslint-enable @typescript-eslint/no-explicit-any */

  return overview.map((item) => {
    const isComment = item.constructor.name === "Comment" || !!item.body;
    return {
      type: isComment ? "comment" : "submission",
      subreddit:
        item.subreddit_name_prefixed ??
        `r/${item.subreddit?.display_name ?? "unknown"}`,
      title: isComment
        ? item.link_title ?? item.body?.slice(0, 80) ?? ""
        : item.title ?? "",
      createdUtc: item.created_utc ?? 0,
      score: item.score ?? 0,
      permalink: `https://reddit.com${item.permalink ?? ""}`,
    };
  });
}
