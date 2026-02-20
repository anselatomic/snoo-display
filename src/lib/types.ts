export interface UserProfile {
  username: string;
  iconUrl: string;
  linkKarma: number;
  commentKarma: number;
  totalKarma: number;
  createdUtc: number;
  isGold: boolean;
  isMod: boolean;
  isEmployee: boolean;
  verified: boolean;
  description: string;
}

export interface UserActivity {
  type: "comment" | "submission";
  subreddit: string;
  title: string;
  createdUtc: number;
  score: number;
  permalink: string;
}
