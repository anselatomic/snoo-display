import Image from "next/image";
import type { UserProfile, UserActivity } from "@/lib/types";

function formatAccountAge(createdUtc: number): string {
  const now = Date.now() / 1000;
  const days = Math.floor((now - createdUtc) / 86400);

  if (days < 1) return "today";
  if (days < 30) return `${days}d`;
  if (days < 365) return `${Math.floor(days / 30)}mo`;

  const years = Math.floor(days / 365);
  const remainingMonths = Math.floor((days % 365) / 30);
  if (remainingMonths === 0) return `${years}y`;
  return `${years}y ${remainingMonths}mo`;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}m`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toString();
}

function timeAgo(createdUtc: number): string {
  const now = Date.now() / 1000;
  const diff = now - createdUtc;
  const minutes = Math.floor(diff / 60);
  const hours = Math.floor(diff / 3600);
  const days = Math.floor(diff / 86400);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

function KarmaStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center">
      <div className="text-lg font-semibold">{formatNumber(value)}</div>
      <div className="text-xs text-zinc-500 dark:text-zinc-400">{label}</div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
      {children}
    </span>
  );
}

function summarizeActivity(activity: UserActivity[]): {
  comments: number;
  posts: number;
  topSubreddits: string[];
} {
  let comments = 0;
  let posts = 0;
  const subredditCounts = new Map<string, number>();

  for (const item of activity) {
    if (item.type === "comment") comments++;
    else posts++;
    subredditCounts.set(
      item.subreddit,
      (subredditCounts.get(item.subreddit) ?? 0) + 1
    );
  }

  const topSubreddits = [...subredditCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([sub]) => sub);

  return { comments, posts, topSubreddits };
}

export function UserProfileCard({
  profile,
  activity,
}: {
  profile: UserProfile;
  activity?: UserActivity[];
}) {
  const summary = activity?.length ? summarizeActivity(activity) : null;
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      <div className="bg-zinc-50 dark:bg-zinc-900 p-6 flex flex-col items-center gap-3">
        {profile.iconUrl ? (
          <Image
            src={profile.iconUrl}
            alt={`${profile.username}'s avatar`}
            width={80}
            height={80}
            className="rounded-full"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-2xl font-bold text-zinc-400 dark:text-zinc-500">
            {profile.username[0]?.toUpperCase()}
          </div>
        )}

        <div className="text-center">
          <h3 className="text-xl font-semibold tracking-tight">
            u/{profile.username}
          </h3>
          {profile.description && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm">
              {profile.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 justify-center">
          {profile.isEmployee && <Badge>Reddit Employee</Badge>}
          {profile.isGold && <Badge>Premium</Badge>}
          {profile.isMod && <Badge>Moderator</Badge>}
          {profile.verified && <Badge>Verified</Badge>}
        </div>
      </div>

      <div className="border-t border-zinc-200 dark:border-zinc-800 px-6 py-4">
        <div className="flex justify-around">
          <KarmaStat label="Post Karma" value={profile.linkKarma} />
          <KarmaStat label="Comment Karma" value={profile.commentKarma} />
          <KarmaStat label="Total Karma" value={profile.totalKarma} />
          <div className="text-center">
            <div className="text-lg font-semibold">
              {formatAccountAge(profile.createdUtc)}
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">
              Account Age
            </div>
          </div>
        </div>
      </div>

      {summary && (
        <div className="border-t border-zinc-200 dark:border-zinc-800 px-6 py-4">
          <h4 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide mb-2">
            Recent Activity
          </h4>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-blue-600 dark:text-blue-400">
              {summary.comments} comment{summary.comments !== 1 ? "s" : ""}
            </span>
            <span className="text-zinc-300 dark:text-zinc-600">&middot;</span>
            <span className="text-green-600 dark:text-green-400">
              {summary.posts} post{summary.posts !== 1 ? "s" : ""}
            </span>
          </div>
          {summary.topSubreddits.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {summary.topSubreddits.map((sub) => (
                <span
                  key={sub}
                  className="text-xs rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-zinc-600 dark:text-zinc-300"
                >
                  {sub}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function UserActivityList({ activity }: { activity: UserActivity[] }) {
  if (activity.length === 0) {
    return (
      <p className="text-zinc-500 dark:text-zinc-400 text-sm">
        No recent activity found.
      </p>
    );
  }

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
      <div className="px-4 py-3 bg-zinc-50 dark:bg-zinc-900">
        <h4 className="text-sm font-semibold">Recent Activity</h4>
      </div>
      {activity.map((item, i) => (
        <a
          key={i}
          href={item.permalink}
          target="_blank"
          rel="noopener noreferrer"
          className="block px-4 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
        >
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 shrink-0 text-xs font-medium rounded px-1.5 py-0.5 ${
                item.type === "comment"
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                  : "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300"
              }`}
            >
              {item.type === "comment" ? "Comment" : "Post"}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm truncate">{item.title}</p>
              <div className="flex gap-3 mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                <span>{item.subreddit}</span>
                <span>{formatNumber(item.score)} pts</span>
                <span>{timeAgo(item.createdUtc)}</span>
              </div>
            </div>
          </div>
        </a>
      ))}
    </div>
  );
}
