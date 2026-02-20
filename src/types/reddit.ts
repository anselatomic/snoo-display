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

export interface RedditPostDetail extends RedditPost {
  selftext: string;
  url: string;
  is_self: boolean;
}

export interface RedditComment {
  id: string;
  author: string;
  body: string;
  score: number;
  created_utc: number;
  depth: number;
  replies: RedditComment[];
}

export interface PostDetailResponse {
  post: RedditPostDetail;
  comments: RedditComment[];
}
