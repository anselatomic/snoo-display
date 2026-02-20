import { fetchUserProfile, fetchUserActivity } from "@/lib/reddit";
import { UserProfileCard, UserActivityList } from "./UserProfileCard";

export async function UserProfileFetcher({
  username,
}: {
  username: string;
}) {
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

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950 p-4">
        <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <UserProfileCard profile={profile!} activity={activity!} />
      <UserActivityList activity={activity!} />
    </div>
  );
}
