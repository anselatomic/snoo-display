import type { RedditOverviewItem } from "@/lib/reddit-types";

function timeAgo(createdUtc: number): string {
  const seconds = Math.floor(Date.now() / 1000 - createdUtc);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(months / 12);
  return `${years}y ago`;
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

interface ActivityListProps {
  items: RedditOverviewItem[];
}

export default function ActivityList({ items }: ActivityListProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        No recent public activity.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => {
        if (item.kind === "t3") {
          // Post
          return (
            <a
              key={`t3-${item.data.id}`}
              href={`https://reddit.com${item.data.permalink}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-md border border-zinc-200 p-4 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <span className="inline-block rounded bg-blue-100 px-1.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                    Post
                  </span>
                  <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                    {item.data.subreddit_name_prefixed}
                  </span>
                  <h3 className="mt-1 text-sm font-medium">
                    {item.data.title}
                  </h3>
                  {item.data.is_self && item.data.selftext && (
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {truncate(item.data.selftext, 200)}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-2 flex gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                <span>{item.data.score} points</span>
                <span>{item.data.num_comments} comments</span>
                <span>{timeAgo(item.data.created_utc)}</span>
              </div>
            </a>
          );
        }

        // Comment (t1)
        return (
          <a
            key={`t1-${item.data.id}`}
            href={`https://reddit.com${item.data.permalink}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-md border border-zinc-200 p-4 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
          >
            <div className="flex-1">
              <span className="inline-block rounded bg-green-100 px-1.5 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900 dark:text-green-300">
                Comment
              </span>
              <span className="ml-2 text-xs text-zinc-500 dark:text-zinc-400">
                {item.data.subreddit_name_prefixed}
              </span>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                on: {item.data.link_title}
              </p>
              <p className="mt-1 text-sm">
                {truncate(item.data.body, 200)}
              </p>
            </div>
            <div className="mt-2 flex gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <span>{item.data.score} points</span>
              <span>{timeAgo(item.data.created_utc)}</span>
            </div>
          </a>
        );
      })}
    </div>
  );
}
