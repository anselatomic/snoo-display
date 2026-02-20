import Link from "next/link";
import { redditFetch } from "@/lib/reddit";
import type {
  RedditUserAboutResponse,
  RedditOverviewResponse,
  RedditUser,
  RedditOverviewItem,
} from "@/lib/reddit-types";
import ProfileCard from "@/components/ProfileCard";
import ActivityList from "@/components/ActivityList";

interface UserPageProps {
  params: Promise<{ username: string }>;
}

type FetchResult =
  | { ok: true; user: RedditUser; items: RedditOverviewItem[] }
  | { ok: false; notFound: boolean; username: string }
  | { ok: true; suspended: true; username: string };

async function fetchUserData(username: string): Promise<FetchResult> {
  try {
    const [aboutRes, overviewRes] = await Promise.all([
      redditFetch<RedditUserAboutResponse>(`/user/${username}/about`),
      redditFetch<RedditOverviewResponse>(`/user/${username}/overview`, {
        limit: "10",
      }),
    ]);

    const user = aboutRes.data;

    if (user.is_suspended) {
      return { ok: true, suspended: true, username };
    }

    return { ok: true, user, items: overviewRes.data.children };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "An unknown error occurred";
    return { ok: false, notFound: message.includes("404"), username };
  }
}

export default async function UserPage({ params }: UserPageProps) {
  const { username } = await params;
  const result = await fetchUserData(username);

  if (!result.ok) {
    return (
      <div className="flex flex-col gap-4">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          &larr; Back to lookup
        </Link>
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950">
          <h2 className="text-lg font-semibold text-red-800 dark:text-red-200">
            {result.notFound ? "User not found" : "Error loading profile"}
          </h2>
          <p className="mt-2 text-sm text-red-600 dark:text-red-400">
            {result.notFound
              ? `The user "u/${result.username}" does not exist or has been deleted.`
              : `Failed to load profile for "u/${result.username}". Please try again later.`}
          </p>
        </div>
      </div>
    );
  }

  if ("suspended" in result) {
    return (
      <div className="flex flex-col gap-4">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
        >
          &larr; Back to lookup
        </Link>
        <div className="rounded-lg border border-zinc-200 p-6 dark:border-zinc-800">
          <h2 className="text-xl font-bold">u/{result.username}</h2>
          <p className="mt-2 text-zinc-500 dark:text-zinc-400">
            This account has been suspended.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/"
        className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      >
        &larr; Back to lookup
      </Link>

      <ProfileCard user={result.user} activityItems={result.items} />

      <div>
        <h3 className="mb-3 text-lg font-semibold">Recent activity</h3>
        <ActivityList items={result.items} />
      </div>
    </div>
  );
}
