import Link from "next/link";
import { fetchUserProfile, fetchUserActivity } from "@/lib/reddit";
import {
  UserProfileCard,
  UserActivityList,
} from "@/components/UserProfileCard";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return {
    title: `u/${username} - Snoo Display`,
    description: `Reddit profile for u/${username}`,
  };
}

export default async function UserPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  let profile;
  let activity;
  let error: string | null = null;

  try {
    [profile, activity] = await Promise.all([
      fetchUserProfile(username),
      fetchUserActivity(username, 10),
    ]);
  } catch (e) {
    error =
      e instanceof Error ? e.message : "Failed to fetch user profile";
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span>/</span>
        <span>u/{username}</span>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 p-4">
          <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
        </div>
      ) : (
        <>
          <UserProfileCard profile={profile!} />
          <UserActivityList activity={activity!} />
        </>
      )}
    </div>
  );
}
