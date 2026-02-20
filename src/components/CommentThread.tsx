import type { RedditComment } from "@/types/reddit";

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

const MAX_DEPTH = 8;

export default function CommentThread({
  comment,
  depth = 0,
}: {
  comment: RedditComment;
  depth?: number;
}) {
  if (depth >= MAX_DEPTH) {
    return (
      <div className="pl-4 py-1 text-xs text-zinc-500 dark:text-zinc-400 italic">
        Continue this thread →
      </div>
    );
  }

  return (
    <div className={`${depth > 0 ? "ml-3 border-l-2 border-zinc-200 pl-3 dark:border-zinc-700" : ""}`}>
      <div className="py-2">
        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {comment.author}
          </span>
          <span>{formatScore(comment.score)} pts</span>
          <span>{timeAgo(comment.created_utc)}</span>
        </div>
        <p className="mt-1 text-sm text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap">
          {comment.body}
        </p>
      </div>
      {comment.replies.length > 0 && (
        <div>
          {comment.replies.map((reply) => (
            <CommentThread key={reply.id} comment={reply} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
