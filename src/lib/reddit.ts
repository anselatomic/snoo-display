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

export type SortOption = "hot" | "new" | "top";

export interface RedditPost {
  id: string;
  name: string;
  title: string;
  score: number;
  author: string;
  numComments: number;
  thumbnail: string | null;
  permalink: string;
  url: string;
  createdUtc: number;
  isSelf: boolean;
  domain: string;
  subreddit: string;
}

export interface SubredditPostsResponse {
  posts: RedditPost[];
  after: string | null;
}

function isValidThumbnail(thumbnail: string | undefined): thumbnail is string {
  if (!thumbnail) return false;
  return thumbnail.startsWith("http");
}

export async function fetchSubredditPosts(
  subredditName: string,
  sort: SortOption = "hot",
  limit: number = 25,
  after?: string
): Promise<SubredditPostsResponse> {
  const reddit = getRedditClient();
  const subreddit = reddit.getSubreddit(subredditName);

  const options: { limit: number; after?: string } = { limit };
  if (after) options.after = after;

  let listing;
  switch (sort) {
    case "new":
      listing = await subreddit.getNew(options);
      break;
    case "top":
      listing = await subreddit.getTop({ ...options, time: "day" });
      break;
    case "hot":
    default:
      listing = await subreddit.getHot(options);
      break;
  }

  const posts: RedditPost[] = listing.map((post) => ({
    id: post.id,
    name: post.name,
    title: post.title,
    score: post.score,
    author: post.author.name,
    numComments: post.num_comments,
    thumbnail: isValidThumbnail(post.thumbnail) ? post.thumbnail : null,
    permalink: post.permalink,
    url: post.url,
    createdUtc: post.created_utc,
    isSelf: post.is_self,
    domain: post.domain,
    subreddit: post.subreddit_name_prefixed,
  }));

  // snoowrap Listing has an `_query` property or we can check for more items
  const afterCursor =
    listing.length > 0 ? listing[listing.length - 1].name : null;

  return { posts, after: afterCursor };
}
