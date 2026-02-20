import { UserLookup } from "@/components/UserLookup";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-semibold tracking-tight">Welcome</h2>
      <p className="text-zinc-600 dark:text-zinc-400">
        Snoo Display lets you browse and visualize Reddit data. Connect your
        Reddit API credentials to get started.
      </p>
      <UserLookup />
    </div>
  );
}
