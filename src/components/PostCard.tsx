import type { RedditPost } from "@/types/reddit";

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
    <article className="flex gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
      {post.thumbnail && (
        <a
          href={`https://reddit.com${post.permalink}`}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.thumbnail}
            alt=""
            className="h-16 w-16 rounded object-cover"
            loading="lazy"
          />
        </a>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <a
          href={`https://reddit.com${post.permalink}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium leading-snug hover:underline"
        >
          {post.title}
        </a>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span title={`${post.score} points`}>{formatScore(post.score)} pts</span>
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
      </div>
    </article>
  );
}
