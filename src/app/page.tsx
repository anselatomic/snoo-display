import SubredditFeed from "@/components/SubredditFeed";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Feed</h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Browse posts from any subreddit.
        </p>
      </div>
      <SubredditFeed />
    </div>
  );
}
