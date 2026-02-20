import { NextRequest, NextResponse } from "next/server";
import { fetchSubredditPosts, type SortOption } from "@/lib/reddit";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  const searchParams = request.nextUrl.searchParams;
  const sort = (searchParams.get("sort") || "hot") as SortOption;
  const after = searchParams.get("after") || undefined;
  const limit = Math.min(
    Number(searchParams.get("limit") || "25"),
    100
  );

  if (!["hot", "new", "top"].includes(sort)) {
    return NextResponse.json(
      { error: "Invalid sort option. Use hot, new, or top." },
      { status: 400 }
    );
  }

  try {
    const data = await fetchSubredditPosts(name, sort, limit, after);
    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch posts";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
