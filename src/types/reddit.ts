export interface RedditPost {
  id: string;
  title: string;
  author: string;
  score: number;
  num_comments: number;
  permalink: string;
  thumbnail: string | null;
  created_utc: number;
  subreddit: string;
}

export interface RedditListingResponse {
  kind: "Listing";
  data: {
    after: string | null;
    children: Array<{
      kind: "t3";
      data: Record<string, unknown>;
    }>;
  };
}

export interface SubredditPostsResponse {
  posts: RedditPost[];
  after: string | null;
}

export type SortOption = "hot" | "new" | "top";

export type TopTimePeriod = "hour" | "day" | "week" | "month" | "year" | "all";
