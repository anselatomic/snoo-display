import { NextRequest, NextResponse } from "next/server";
import { redditFetch } from "@/lib/reddit";
import type {
  RedditListingResponse,
  RedditPost,
  SubredditPostsResponse,
} from "@/types/reddit";

const VALID_SORTS = new Set(["hot", "new", "top"]);
const VALID_TIME_PERIODS = new Set([
  "hour",
  "day",
  "week",
  "month",
  "year",
  "all",
]);
const SUBREDDIT_RE = /^[A-Za-z0-9_]{1,21}$/;

function extractPost(child: { data: Record<string, unknown> }): RedditPost {
  const d = child.data;
  const thumbnail = typeof d.thumbnail === "string" && d.thumbnail.startsWith("http")
    ? d.thumbnail
    : null;

  return {
    id: d.id as string,
    title: d.title as string,
    author: d.author as string,
    score: d.score as number,
    num_comments: d.num_comments as number,
    permalink: d.permalink as string,
    thumbnail,
    created_utc: d.created_utc as number,
    subreddit: d.subreddit as string,
  };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;

  if (!SUBREDDIT_RE.test(name)) {
    return NextResponse.json(
      { error: "Invalid subreddit name" },
      { status: 400 },
    );
  }

  const searchParams = request.nextUrl.searchParams;
  const sort = searchParams.get("sort") ?? "hot";
  const limitStr = searchParams.get("limit") ?? "25";
  const after = searchParams.get("after") ?? undefined;
  const t = searchParams.get("t") ?? "day";

  if (!VALID_SORTS.has(sort)) {
    return NextResponse.json(
      { error: "Invalid sort. Must be hot, new, or top." },
      { status: 400 },
    );
  }

  const limit = Math.min(Math.max(parseInt(limitStr, 10) || 25, 1), 100);

  if (sort === "top" && !VALID_TIME_PERIODS.has(t)) {
    return NextResponse.json(
      { error: "Invalid time period for top sort." },
      { status: 400 },
    );
  }

  const redditParams: Record<string, string> = {
    limit: String(limit),
  };
  if (after) redditParams.after = after;
  if (sort === "top") redditParams.t = t;

  try {
    const listing = await redditFetch<RedditListingResponse>(
      `/r/${name}/${sort}`,
      redditParams,
    );

    const posts = listing.data.children.map(extractPost);

    const response: SubredditPostsResponse = {
      posts,
      after: listing.data.after,
    };

    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    if (message.includes("404")) {
      return NextResponse.json(
        { error: `Subreddit r/${name} not found` },
        { status: 404 },
      );
    }

    if (message.includes("429")) {
      return NextResponse.json(
        { error: "Rate limited by Reddit. Please try again later." },
        { status: 429 },
      );
    }

    return NextResponse.json(
      { error: "Failed to fetch posts from Reddit" },
      { status: 500 },
    );
  }
}
