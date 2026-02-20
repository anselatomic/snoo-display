"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import type { PostDetailResponse } from "@/lib/reddit";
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

export default function PostDetail({ postId }: { postId: string }) {
  const [data, setData] = useState<PostDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/post/${encodeURIComponent(postId)}`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `Failed to fetch (${res.status})`);
        }
        const json: PostDetailResponse = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load post");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [postId]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="h-6 w-48 rounded bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
        <div className="h-8 w-full rounded bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
        <div className="h-32 w-full rounded bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
        <div className="h-4 w-32 rounded bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-16 w-full rounded bg-zinc-100 dark:bg-zinc-800 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <Link
          href="/"
          className="text-sm text-zinc-500 dark:text-zinc-400 hover:underline"
        >
          &larr; Back to feed
        </Link>
        <div className="p-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
          {error}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { post, comments } = data;
  const isImage = /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(post.url);
  const isExternalLink = !post.isSelf && !isImage;

  return (
    <div className="flex flex-col gap-4">
      {/* Back link */}
      <Link
        href="/"
        className="text-sm text-zinc-500 dark:text-zinc-400 hover:underline"
      >
        &larr; Back to feed
      </Link>

      {/* Post content */}
      <article className="flex flex-col gap-3 p-4 rounded-lg border border-zinc-200 dark:border-zinc-800">
        {/* Post metadata */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span>{post.subreddit}</span>
          <span>·</span>
          <span>u/{post.author}</span>
          <span>·</span>
          <span>{timeAgo(post.createdUtc)}</span>
        </div>

        {/* Title */}
        <h1 className="text-xl font-semibold leading-snug">{post.title}</h1>

        {/* Score and comments count */}
        <div className="flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center gap-1">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 15l7-7 7 7"
              />
            </svg>
            {formatScore(post.score)} points
          </span>
          <span>{post.numComments} comments</span>
        </div>

        {/* Image */}
        {isImage && (
          <div className="rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800">
            <img
              src={post.url}
              alt={post.title}
              className="max-w-full max-h-[600px] object-contain mx-auto"
            />
          </div>
        )}

        {/* External link */}
        {isExternalLink && (
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline break-all"
          >
            {post.url} ↗
          </a>
        )}

        {/* Self-text */}
        {post.isSelf && post.selftext && (
          <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {post.selftext}
          </div>
        )}
      </article>

      {/* Comments section */}
      <section>
        <h2 className="text-lg font-semibold mb-3">
          Comments ({post.numComments})
        </h2>
        <CommentThread comments={comments} />
      </section>
    </div>
  );
}
