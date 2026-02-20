#!/usr/bin/env bash
set -euo pipefail

# Reset script for snoo-display nversa test project
# Closes all PRs, unclaims all tasks, resets statuses to open, deletes feature branches

API="https://bottleneck-psi.vercel.app/api"
STREAM_ID="181a2405-7efd-4ec5-adad-33391b4253d4"
REPO="anselatomic/snoo-display"

echo "=== Resetting snoo-display test project ==="

# Get all tasks in this stream
TASKS=$(curl -s "$API/tasks?stream_id=$STREAM_ID")
TASK_IDS=$(echo "$TASKS" | jq -r '.[].id // empty' 2>/dev/null || echo "$TASKS" | jq -r '.tasks[]?.id // empty' 2>/dev/null)

if [ -z "$TASK_IDS" ]; then
  echo "No tasks found. Trying alternate response format..."
  TASK_IDS=$(echo "$TASKS" | jq -r 'if type == "array" then .[].id else .tasks[]?.id end' 2>/dev/null)
fi

echo "Found tasks: $(echo "$TASK_IDS" | wc -l | tr -d ' ')"

# Close all open PRs in the repo
echo ""
echo "--- Closing open PRs ---"
PR_LIST=$(gh pr list --repo "$REPO" --state open --json number,headRefName --jq '.[] | "\(.number) \(.headRefName)"' 2>/dev/null || true)
if [ -n "$PR_LIST" ]; then
  while IFS=' ' read -r pr_num branch_name; do
    echo "Closing PR #$pr_num (branch: $branch_name)"
    gh pr close "$pr_num" --repo "$REPO" --delete-branch 2>/dev/null || true
  done <<< "$PR_LIST"
else
  echo "No open PRs found."
fi

# Delete remote feature branches
echo ""
echo "--- Cleaning remote feature branches ---"
REMOTE_BRANCHES=$(git ls-remote --heads "https://github.com/$REPO.git" 2>/dev/null | awk '{print $2}' | sed 's|refs/heads/||' | grep -v '^main$' || true)
if [ -n "$REMOTE_BRANCHES" ]; then
  while IFS= read -r branch; do
    echo "Deleting remote branch: $branch"
    gh api "repos/$REPO/git/refs/heads/$branch" -X DELETE 2>/dev/null || true
  done <<< "$REMOTE_BRANCHES"
else
  echo "No remote feature branches to delete."
fi

# Delete local feature branches and worktrees
echo ""
echo "--- Cleaning local branches and worktrees ---"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_DIR="$(dirname "$SCRIPT_DIR")"
git -C "$REPO_DIR" worktree prune 2>/dev/null || true
for branch in $(git -C "$REPO_DIR" branch | grep feature/ | tr -d ' '); do
  git -C "$REPO_DIR" branch -D "$branch" 2>/dev/null && echo "Deleted local branch: $branch"
done
# Clean up /tmp worktrees
rm -rf /tmp/nversa-* 2>/dev/null && echo "Cleaned /tmp/nversa-* worktrees"

# Reset all tasks: unclaim, clear PR, reset status
echo ""
echo "--- Resetting tasks ---"
for TASK_ID in $TASK_IDS; do
  TITLE=$(echo "$TASKS" | jq -r ".. | select(.id? == \"$TASK_ID\") | .title" 2>/dev/null | head -1)
  echo "Resetting: $TITLE ($TASK_ID)"

  # Unclaim
  curl -s -X POST "$API/tasks/$TASK_ID/status" \
    -H "Content-Type: application/json" \
    -d '{"action": "unclaim"}' > /dev/null 2>&1 || true

  # Clear PR and branch
  curl -s -X PATCH "$API/tasks/$TASK_ID" \
    -H "Content-Type: application/json" \
    -d '{"pr_number": null, "branch": null}' > /dev/null 2>&1 || true

  # Reset status to open (if it was done/rejected)
  curl -s -X PATCH "$API/tasks/$TASK_ID" \
    -H "Content-Type: application/json" \
    -d '{"status": "open"}' > /dev/null 2>&1 || true
done

echo ""
echo "=== Reset complete ==="
echo "Stream: $STREAM_ID"
echo "Repo: https://github.com/$REPO"
echo "Dashboard: https://bottleneck-psi.vercel.app"
