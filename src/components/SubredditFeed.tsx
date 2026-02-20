"use client";

import { useState, useCallback } from "react";
import type { RedditPost, SortOption, SubredditPostsResponse } from "@/lib/reddit";
import PostCard from "./PostCard";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "hot", label: "Hot" },
  { value: "new", label: "New" },
  { value: "top", label: "Top" },
];

interface SubredditFeedProps {
  subreddit?: string;
}

export default function SubredditFeed({
  subreddit: initialSubreddit = "popular",
}: SubredditFeedProps) {
  const [subreddit, setSubreddit] = useState(initialSubreddit);
  const [inputValue, setInputValue] = useState(initialSubreddit);
  const [sort, setSort] = useState<SortOption>("hot");
  const [posts, setPosts] = useState<RedditPost[]>([]);
  const [after, setAfter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  const fetchPosts = useCallback(
    async (
      sub: string,
      sortBy: SortOption,
      afterCursor?: string
    ): Promise<SubredditPostsResponse> => {
      const params = new URLSearchParams({ sort: sortBy, limit: "25" });
      if (afterCursor) params.set("after", afterCursor);

      const res = await fetch(
        `/api/subreddit/${encodeURIComponent(sub)}/posts?${params}`
      );

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `Failed to fetch (${res.status})`);
      }

      return res.json();
    },
    []
  );

  const loadPosts = useCallback(
    async (sub: string, sortBy: SortOption) => {
      setLoading(true);
      setError(null);
      setPosts([]);
      setAfter(null);
      try {
        const data = await fetchPosts(sub, sortBy);
        setPosts(data.posts);
        setAfter(data.after);
        setHasLoaded(true);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch posts");
      } finally {
        setLoading(false);
      }
    },
    [fetchPosts]
  );

  const loadMore = useCallback(async () => {
    if (!after || loadingMore) return;
    setLoadingMore(true);
    setError(null);
    try {
      const data = await fetchPosts(subreddit, sort, after);
      setPosts((prev) => [...prev, ...data.posts]);
      setAfter(data.posts.length > 0 ? data.after : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load more");
    } finally {
      setLoadingMore(false);
    }
  }, [after, loadingMore, fetchPosts, subreddit, sort]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim().replace(/^r\//, "");
    if (!trimmed) return;
    setSubreddit(trimmed);
    loadPosts(trimmed, sort);
  };

  const handleSortChange = (newSort: SortOption) => {
    setSort(newSort);
    if (hasLoaded) {
      loadPosts(subreddit, newSort);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Subreddit input */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">
            r/
          </span>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="subreddit name"
            className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-500"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          {loading ? "Loading..." : "Go"}
        </button>
      </form>

      {/* Sort tabs */}
      <div className="flex gap-1">
        {SORT_OPTIONS.map((option) => (
          <button
            key={option.value}
            onClick={() => handleSortChange(option.value)}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
              sort === option.value
                ? "bg-zinc-200 dark:bg-zinc-800 font-medium"
                : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="p-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
          {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-lg bg-zinc-100 dark:bg-zinc-800 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Posts */}
      {!loading && posts.length > 0 && (
        <div className="flex flex-col gap-2">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && hasLoaded && posts.length === 0 && !error && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-8">
          No posts found in r/{subreddit}.
        </p>
      )}

      {/* Load more */}
      {!loading && after && posts.length > 0 && (
        <button
          onClick={loadMore}
          disabled={loadingMore}
          className="mx-auto px-6 py-2 text-sm font-medium rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors"
        >
          {loadingMore ? "Loading..." : "Load More"}
        </button>
      )}
    </div>
  );
}
