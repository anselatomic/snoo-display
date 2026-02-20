"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { PostDetailResponse, RedditComment, RedditPostDetail } from "@/types/reddit";
import CommentThread from "./CommentThread";

function timeAgo(utcSeconds: number): string {
  const seconds = Math.floor(Date.now() / 1000 - utcSeconds);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatScore(score: number): string {
  if (score >= 1000) return `${(score / 1000).toFixed(1)}k`;
  return String(score);
}

const IMAGE_RE = /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i;

function PostContent({ post }: { post: RedditPostDetail }) {
  if (post.is_self) {
    if (!post.selftext) return null;
    return (
      <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-zinc-50 p-4 text-sm text-zinc-800 dark:bg-zinc-800/50 dark:text-zinc-200">
        {post.selftext}
      </pre>
    );
  }

  if (IMAGE_RE.test(post.url)) {
    return (
      <div className="mt-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={post.url}
          alt={post.title}
          className="max-h-[600px] rounded-lg object-contain"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="mt-3">
      <a
        href={post.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-blue-600 hover:underline dark:text-blue-400"
      >
        {post.url}
      </a>
    </div>
  );
}

export default function PostDetail({
  subreddit,
  postId,
}: {
  subreddit: string;
  postId: string;
}) {
  const [post, setPost] = useState<RedditPostDetail | null>(null);
  const [comments, setComments] = useState<RedditComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `/api/subreddit/${encodeURIComponent(subreddit)}/comments/${encodeURIComponent(postId)}`,
        );

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(
            (body as { error?: string }).error ??
              `Failed to load post (${res.status})`,
          );
        }

        const data: PostDetailResponse = await res.json();

        if (!cancelled) {
          setPost(data.post);
          setComments(data.comments);
        }
      } catch (err) {
        if (!cancelled) {
          setError((err as Error).message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [subreddit, postId]);

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600 dark:border-zinc-700 dark:border-t-zinc-300" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <Link
          href={`/r/${subreddit}`}
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          ← Back to r/{subreddit}
        </Link>
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          {error}
        </div>
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="flex flex-col gap-4">
      <Link
        href={`/r/${subreddit}`}
        className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        ← Back to r/{subreddit}
      </Link>

      <article>
        <h1 className="text-xl font-bold">{post.title}</h1>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span title={`${post.score} points`}>
            {formatScore(post.score)} pts
          </span>
          <span>{post.num_comments} comments</span>
          <span>
            by{" "}
            <a
              href={`https://reddit.com/u/${post.author}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              u/{post.author}
            </a>
          </span>
          <span>r/{post.subreddit}</span>
          <span>{timeAgo(post.created_utc)}</span>
        </div>

        <PostContent post={post} />
      </article>

      <hr className="border-zinc-200 dark:border-zinc-800" />

      <section>
        <h2 className="text-lg font-semibold">Comments</h2>
        {comments.length === 0 ? (
          <p className="py-4 text-sm text-zinc-500">No comments yet.</p>
        ) : (
          <div className="mt-2 flex flex-col gap-1">
            {comments.map((comment) => (
              <CommentThread key={comment.id} comment={comment} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
