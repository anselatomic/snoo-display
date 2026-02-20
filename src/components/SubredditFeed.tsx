"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  RedditPost,
  SortOption,
  SubredditPostsResponse,
} from "@/types/reddit";
import PostCard from "./PostCard";
import SortTabs from "./SortTabs";

export default function SubredditFeed({
  subreddit,
}: {
  subreddit: string;
}) {
  const [posts, setPosts] = useState<RedditPost[]>([]);
  const [after, setAfter] = useState<string | null>(null);
  const [sort, setSort] = useState<SortOption>("hot");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const fetchPosts = useCallback(
    async (cursor?: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);

      const params = new URLSearchParams({ sort, limit: "25" });
      if (cursor) params.set("after", cursor);
      if (sort === "top") params.set("t", "day");

      try {
        const res = await fetch(
          `/api/subreddit/${encodeURIComponent(subreddit)}/posts?${params}`,
          { signal: controller.signal },
        );

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(
            (body as { error?: string }).error ??
              `Failed to load posts (${res.status})`,
          );
        }

        const data: SubredditPostsResponse = await res.json();

        setPosts((prev) => (cursor ? [...prev, ...data.posts] : data.posts));
        setAfter(data.after);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [sort, subreddit],
  );

  useEffect(() => {
    setPosts([]);
    setAfter(null);
    fetchPosts();
  }, [fetchPosts]);

  const handleSortChange = (newSort: SortOption) => {
    if (newSort === sort) return;
    setSort(newSort);
  };

  const handleLoadMore = () => {
    if (after) fetchPosts(after);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">r/{subreddit}</h2>
        <SortTabs active={sort} onChange={handleSortChange} disabled={loading && posts.length === 0} />
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-2">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600 dark:border-zinc-700 dark:border-t-zinc-300" />
        </div>
      )}

      {!loading && after && (
        <button
          onClick={handleLoadMore}
          className="mx-auto rounded-md bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
        >
          Load More
        </button>
      )}

      {!loading && posts.length === 0 && !error && (
        <p className="py-8 text-center text-sm text-zinc-500">
          No posts found.
        </p>
      )}
    </div>
  );
}
