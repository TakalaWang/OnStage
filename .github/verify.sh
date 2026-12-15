#!/usr/bin/env bash
set -euo pipefail
api="repos/$GITHUB_REPOSITORY"
site=https://onstage.takalawang.dev
latest() { gh api "$api/commits/main" --jq .sha; }
for ((i=0; i<60; i++)); do
  if [[ $(latest) != "$GITHUB_SHA" ]]; then exit 0; fi
  state=$(gh api "$api/commits/$GITHUB_SHA/status" --jq '.statuses[]|select(.context=="Vercel")|.state')
  case "$state" in
    success) break ;;
    error|failure) echo "Vercel rejected the deployment"; exit 1 ;;
  esac
  sleep 10
done
[[ $state == success ]]
healthy() {
  curl -fsS --max-time 15 "$site/" -o /tmp/home.html &&
    grep -q '幕間' /tmp/home.html &&
    curl -fsS --max-time 15 "$site/shows.json" | jq -e '.shows|length>0' &&
    [[ $(curl -sS --max-time 15 -o /dev/null -w '%{http_code}' -H "Origin: $site" -H 'Content-Type: application/json' -d '{}' "$site/api/errors") == 400 ]]
}
for ((i=0; i<5; i++)); do
  if healthy; then
    [[ $(latest) == "$GITHUB_SHA" ]] || exit 0
    gh api -X POST "$api/statuses/$GITHUB_SHA" -f context=production/verified -f state=success
    exit 0
  fi
  sleep 15
done
[[ $(latest) == "$GITHUB_SHA" ]] || exit 0
# Never roll back a rollback, or restore workflows from an older revision.
if git log -1 --format=%s | grep -q '^chore: restore verified production'; then exit 1; fi
good=''
while read -r revision; do
  if gh api "$api/commits/$revision/status" --jq '.statuses[]|select(.context=="production/verified")|.state' | grep -qx success; then
    good=$revision
    break
  fi
done < <(git rev-list --first-parent --max-count=30 HEAD^)
[[ $good =~ ^[0-9a-f]{40}$ ]]
git merge-base --is-ancestor "$good" HEAD
git restore --source="$good" --staged --worktree -- . ':!.github' ':!.release-please-manifest.json' ':!CHANGELOG.md'
npm pkg set version="$(git show HEAD:package.json | jq -r .version)"
git add package.json
bash .github/propose.sh restore "chore: restore verified production $good"
exit 1
