const REDDIT_CLIENT_ID = process.env.REDDIT_CLIENT_ID;
const REDDIT_CLIENT_SECRET = process.env.REDDIT_CLIENT_SECRET;
const REDDIT_USERNAME = process.env.REDDIT_USERNAME;
const REDDIT_PASSWORD = process.env.REDDIT_PASSWORD;

const TOKEN_URL = "https://www.reddit.com/api/v1/access_token";
const API_BASE = "https://oauth.reddit.com";
const USER_AGENT = `web:snoo-display:0.1.0 (by /u/${REDDIT_USERNAME ?? "unknown"})`;

/** Buffer in ms before token expiry to trigger a refresh (60 seconds). */
const EXPIRY_BUFFER_MS = 60_000;

let cachedToken: { accessToken: string; expiresAt: number } | null = null;

function assertEnvVars(): void {
  const missing: string[] = [];
  if (!REDDIT_CLIENT_ID) missing.push("REDDIT_CLIENT_ID");
  if (!REDDIT_CLIENT_SECRET) missing.push("REDDIT_CLIENT_SECRET");
  if (!REDDIT_USERNAME) missing.push("REDDIT_USERNAME");
  if (!REDDIT_PASSWORD) missing.push("REDDIT_PASSWORD");
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. ` +
        "Copy .env.example to .env.local and fill in your Reddit credentials.",
    );
  }
}

/**
 * Fetch an OAuth2 access token from Reddit using script-app (password grant) credentials.
 * Caches the token in-memory and refreshes it when it expires.
 */
export async function getAccessToken(): Promise<string> {
  assertEnvVars();

  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.accessToken;
  }

  const credentials = btoa(`${REDDIT_CLIENT_ID}:${REDDIT_CLIENT_SECRET}`);

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
    },
    body: new URLSearchParams({
      grant_type: "password",
      username: REDDIT_USERNAME!,
      password: REDDIT_PASSWORD!,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Reddit auth failed (${res.status}): ${body}`);
  }

  const data = (await res.json()) as {
    access_token: string;
    expires_in: number;
  };

  cachedToken = {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000 - EXPIRY_BUFFER_MS,
  };

  return cachedToken.accessToken;
}

/**
 * Authenticated GET request to the Reddit OAuth API.
 *
 * @param endpoint - Path relative to `https://oauth.reddit.com`, e.g. `/r/nextjs/hot`
 * @param params - Optional query parameters
 */
export async function redditFetch<T = unknown>(
  endpoint: string,
  params?: Record<string, string>,
): Promise<T> {
  const token = await getAccessToken();

  const url = new URL(endpoint, API_BASE);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url.searchParams.set(key, value);
    }
  }

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      "User-Agent": USER_AGENT,
    },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Reddit API error (${res.status}): ${body}`);
  }

  return res.json() as Promise<T>;
}
