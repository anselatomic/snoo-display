import PostDetail from "@/components/PostDetail";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ name: string; postId: string }>;
}) {
  const { name, postId } = await params;

  return <PostDetail subreddit={name} postId={postId} />;
}
