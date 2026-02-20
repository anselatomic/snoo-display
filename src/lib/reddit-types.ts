/** Reddit user profile data from /user/{username}/about */
export interface RedditUser {
  name: string;
  icon_img: string;
  link_karma: number;
  comment_karma: number;
  created_utc: number;
  is_suspended?: boolean;
  subreddit?: {
    display_name_prefixed: string;
    public_description: string;
  };
}

export interface RedditUserAboutResponse {
  kind: "t2";
  data: RedditUser;
}

/** Reddit listing wrapper */
export interface RedditListing<T> {
  kind: "Listing";
  data: {
    after: string | null;
    children: T[];
  };
}

/** Reddit comment (t1) */
export interface RedditComment {
  kind: "t1";
  data: {
    id: string;
    author: string;
    body: string;
    subreddit: string;
    subreddit_name_prefixed: string;
    link_title: string;
    link_permalink: string;
    score: number;
    created_utc: number;
    permalink: string;
  };
}

/** Reddit post (t3) */
export interface RedditPost {
  kind: "t3";
  data: {
    id: string;
    author: string;
    title: string;
    selftext: string;
    subreddit: string;
    subreddit_name_prefixed: string;
    score: number;
    num_comments: number;
    created_utc: number;
    permalink: string;
    url: string;
    is_self: boolean;
  };
}

export type RedditOverviewItem = RedditComment | RedditPost;

export type RedditOverviewResponse = RedditListing<RedditOverviewItem>;
