import { NextResponse } from "next/server";
import { redditFetch } from "@/lib/reddit";
import type { RedditComment, RedditPostDetail } from "@/types/reddit";

const SUBREDDIT_RE = /^[A-Za-z0-9_]{1,21}$/;
const POST_ID_RE = /^[A-Za-z0-9]+$/;

interface CommentListing {
  kind: "Listing";
  data: {
    children: Array<{
      kind: string;
      data: Record<string, unknown>;
    }>;
  };
}

function extractComment(child: {
  kind: string;
  data: Record<string, unknown>;
}): RedditComment | null {
  if (child.kind !== "t1") return null;

  const d = child.data;
  const replies: RedditComment[] = [];

  if (d.replies && typeof d.replies === "object") {
    const repliesListing = d.replies as CommentListing;
    if (repliesListing.data?.children) {
      for (const reply of repliesListing.data.children) {
        const extracted = extractComment(reply);
        if (extracted) replies.push(extracted);
      }
    }
  }

  return {
    id: d.id as string,
    author: d.author as string,
    body: d.body as string,
    score: d.score as number,
    created_utc: d.created_utc as number,
    depth: (d.depth as number) ?? 0,
    replies,
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string; postId: string }> },
) {
  const { name, postId } = await params;

  if (!SUBREDDIT_RE.test(name)) {
    return NextResponse.json(
      { error: "Invalid subreddit name" },
      { status: 400 },
    );
  }

  if (!POST_ID_RE.test(postId)) {
    return NextResponse.json(
      { error: "Invalid post ID" },
      { status: 400 },
    );
  }

  try {
    const listings = await redditFetch<CommentListing[]>(
      `/r/${name}/comments/${postId}`,
    );

    const postData = listings[0].data.children[0].data;
    const thumbnail =
      typeof postData.thumbnail === "string" &&
      postData.thumbnail.startsWith("http")
        ? postData.thumbnail
        : null;

    const post: RedditPostDetail = {
      id: postData.id as string,
      title: postData.title as string,
      author: postData.author as string,
      score: postData.score as number,
      num_comments: postData.num_comments as number,
      permalink: postData.permalink as string,
      thumbnail,
      created_utc: postData.created_utc as number,
      subreddit: postData.subreddit as string,
      selftext: (postData.selftext as string) ?? "",
      url: (postData.url as string) ?? "",
      is_self: (postData.is_self as boolean) ?? false,
    };

    const comments: RedditComment[] = [];
    for (const child of listings[1].data.children) {
      const comment = extractComment(child);
      if (comment) comments.push(comment);
    }

    return NextResponse.json({ post, comments });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";

    if (message.includes("404")) {
      return NextResponse.json(
        { error: "Post not found" },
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
      { error: "Failed to fetch post details from Reddit" },
      { status: 500 },
    );
  }
}
