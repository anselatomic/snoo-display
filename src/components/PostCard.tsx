import type { RedditPost } from "@/lib/reddit";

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
  if (score >= 10000) return `${(score / 1000).toFixed(1)}k`;
  if (score >= 1000) return `${(score / 1000).toFixed(1)}k`;
  return String(score);
}

export default function PostCard({ post }: { post: RedditPost }) {
  return (
    <article className="flex gap-3 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
      {/* Score */}
      <div className="flex flex-col items-center justify-start min-w-[3rem] pt-1">
        <svg
          className="w-4 h-4 text-zinc-400"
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
        <span className="text-sm font-medium">{formatScore(post.score)}</span>
      </div>

      {/* Thumbnail */}
      {post.thumbnail && (
        <div className="flex-shrink-0 w-16 h-16 rounded overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          <img
            src={post.thumbnail}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <a
          href={`https://reddit.com${post.permalink}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium leading-snug hover:underline line-clamp-2"
        >
          {post.title}
        </a>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          <span>{post.subreddit}</span>
          <span>·</span>
          <span>u/{post.author}</span>
          <span>·</span>
          <span>{timeAgo(post.createdUtc)}</span>
          <span>·</span>
          <a
            href={`https://reddit.com${post.permalink}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            {post.numComments} comments
          </a>
          {!post.isSelf && (
            <>
              <span>·</span>
              <span className="truncate max-w-[10rem]">{post.domain}</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
