import UserLookupForm from "@/components/UserLookupForm";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome to Snoo Display</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          A Next.js app for displaying data from Reddit.
        </p>
      </div>

      <div>
        <h2 className="mb-2 text-lg font-semibold">Look up a user</h2>
        <UserLookupForm />
      </div>
    </div>
  );
}
