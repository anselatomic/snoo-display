import SubredditFeed from "@/components/SubredditFeed";

export default async function SubredditPage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;

  return <SubredditFeed subreddit={name} />;
}
