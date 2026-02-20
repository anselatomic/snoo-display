import Snoowrap from "snoowrap";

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
