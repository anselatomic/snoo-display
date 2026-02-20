import type { RedditComment } from "@/lib/reddit";

function timeAgo(utcSeconds: number): string {
  const seconds = Math.floor(Date.now() / 1000 - utcSeconds);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function formatScore(score: number): string {
  if (score >= 1000) return `${(score / 1000).toFixed(1)}k`;
  return String(score);
}

const MAX_NESTING_DEPTH = 8;

function Comment({ comment }: { comment: RedditComment }) {
  const isDeleted =
    comment.author === "[deleted]" && comment.body === "[deleted]";

  return (
    <div
      className={`${comment.depth > 0 ? "ml-4 pl-3 border-l-2 border-zinc-200 dark:border-zinc-700" : ""}`}
    >
      <div className="py-2">
        {/* Comment header */}
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            u/{comment.author}
          </span>
          <span>·</span>
          <span>{formatScore(comment.score)} points</span>
          <span>·</span>
          <span>{timeAgo(comment.createdUtc)}</span>
        </div>

        {/* Comment body */}
        <div
          className={`mt-1 text-sm leading-relaxed ${isDeleted ? "text-zinc-400 dark:text-zinc-500 italic" : ""}`}
        >
          {comment.body}
        </div>
      </div>

      {/* Nested replies */}
      {comment.replies.length > 0 && comment.depth < MAX_NESTING_DEPTH && (
        <div className="mt-1">
          {comment.replies.map((reply) => (
            <Comment key={reply.id} comment={reply} />
          ))}
        </div>
      )}

      {comment.replies.length > 0 && comment.depth >= MAX_NESTING_DEPTH && (
        <p className="ml-4 py-1 text-xs text-zinc-400 dark:text-zinc-500 italic">
          Continue this thread &rarr;
        </p>
      )}
    </div>
  );
}

export default function CommentThread({
  comments,
}: {
  comments: RedditComment[];
}) {
  if (comments.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400 py-4 text-center">
        No comments yet.
      </p>
    );
  }

  return (
    <div className="flex flex-col divide-y divide-zinc-100 dark:divide-zinc-800">
      {comments.map((comment) => (
        <Comment key={comment.id} comment={comment} />
      ))}
    </div>
  );
}
