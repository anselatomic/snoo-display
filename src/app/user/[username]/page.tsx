import Link from "next/link";
import { UserProfileFetcher } from "@/components/UserProfileFetcher";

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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span>/</span>
        <span>u/{username}</span>
      </div>

      <UserProfileFetcher username={username} />
    </div>
  );
}
