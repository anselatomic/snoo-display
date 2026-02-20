import type { RedditUser, RedditOverviewItem } from "@/lib/reddit-types";

function formatAccountAge(createdUtc: number): string {
  const now = Date.now() / 1000;
  const diffSeconds = now - createdUtc;
  const days = Math.floor(diffSeconds / 86400);

  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (months > 0) parts.push(`${months} ${months === 1 ? "month" : "months"}`);
  if (parts.length === 0) {
    if (days > 0) return `${days} ${days === 1 ? "day" : "days"}`;
    return "less than a day";
  }
  return parts.join(", ");
}

function formatKarma(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}m`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toString();
}

function getActivitySummary(items: RedditOverviewItem[]) {
  const subredditCounts: Record<string, number> = {};
  let postCount = 0;
  let commentCount = 0;

  for (const item of items) {
    if (item.kind === "t3") {
      postCount++;
      subredditCounts[item.data.subreddit] =
        (subredditCounts[item.data.subreddit] || 0) + 1;
    } else {
      commentCount++;
      subredditCounts[item.data.subreddit] =
        (subredditCounts[item.data.subreddit] || 0) + 1;
    }
  }

  const topSubreddits = Object.entries(subredditCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => `r/${name}`);

  return { postCount, commentCount, topSubreddits };
}

function isValidAvatarUrl(url: string | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  // Filter out Reddit's default avatar URLs
  if (trimmed.includes("default_icon")) return false;
  return trimmed.startsWith("http");
}

function getInitialColor(username: string): string {
  const colors = [
    "bg-red-500",
    "bg-orange-500",
    "bg-amber-500",
    "bg-emerald-500",
    "bg-teal-500",
    "bg-cyan-500",
    "bg-blue-500",
    "bg-violet-500",
    "bg-purple-500",
    "bg-pink-500",
  ];
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

interface ProfileCardProps {
  user: RedditUser;
  activityItems: RedditOverviewItem[];
}

export default function ProfileCard({ user, activityItems }: ProfileCardProps) {
  const hasAvatar = isValidAvatarUrl(user.icon_img);
  const accountAge = formatAccountAge(user.created_utc);
  const { postCount, commentCount, topSubreddits } =
    getActivitySummary(activityItems);

  return (
    <div className="rounded-lg border border-zinc-200 p-6 dark:border-zinc-800">
      <div className="flex items-start gap-4">
        {/* Avatar */}
        {hasAvatar ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={user.icon_img}
            alt={`${user.name}'s avatar`}
            width={64}
            height={64}
            className="h-16 w-16 rounded-full object-cover"
          />
        ) : (
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white ${getInitialColor(user.name)}`}
          >
            {user.name[0].toUpperCase()}
          </div>
        )}

        {/* User info */}
        <div className="flex-1">
          <h2 className="text-xl font-bold">u/{user.name}</h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Account age: {accountAge}
          </p>

          {/* Karma */}
          <div className="mt-3 flex gap-4 text-sm">
            <div>
              <span className="font-semibold">
                {formatKarma(user.link_karma)}
              </span>{" "}
              <span className="text-zinc-500 dark:text-zinc-400">
                post karma
              </span>
            </div>
            <div>
              <span className="font-semibold">
                {formatKarma(user.comment_karma)}
              </span>{" "}
              <span className="text-zinc-500 dark:text-zinc-400">
                comment karma
              </span>
            </div>
          </div>

          {/* Activity summary */}
          {activityItems.length > 0 && (
            <div className="mt-4 rounded-md bg-zinc-50 p-3 text-sm dark:bg-zinc-900">
              <p className="font-medium">Recent activity</p>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                {postCount} {postCount === 1 ? "post" : "posts"},{" "}
                {commentCount} {commentCount === 1 ? "comment" : "comments"} in
                recent history
              </p>
              {topSubreddits.length > 0 && (
                <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                  Most active in: {topSubreddits.join(", ")}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
