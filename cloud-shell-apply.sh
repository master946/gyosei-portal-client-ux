#!/usr/bin/env bash
# 顧問先画面の文言・進み方を Origin の契約ブランチへ載せる（デプロイはしない）
set -euo pipefail

BASE_URL="https://raw.githubusercontent.com/master946/gyosei-portal-client-ux/cursor/client-ux-friendly-2026-12-16"
BRANCH_SRC="cursor/contract-issuance-016f"
BRANCH_NEW="cursor/client-ux-friendly-2026-12-16"

if [[ -d "${HOME}/gyosei-portal-fix/.git" ]]; then
  REPO_DIR="${HOME}/gyosei-portal-fix"
elif [[ -d "${HOME}/gyosei-portal/.git" ]]; then
  REPO_DIR="${HOME}/gyosei-portal"
else
  echo "先に Origin の gyosei-portal を ~/gyosei-portal-fix へ clone してください。"
  exit 1
fi
echo "対象: ${REPO_DIR}"

cd "${REPO_DIR}"
git fetch origin
git checkout "${BRANCH_SRC}"
git reset --hard "origin/${BRANCH_SRC}"
git checkout -B "${BRANCH_NEW}"

fetch_file() {
  local rel="$1"
  local encoded
  encoded="$(python3 -c 'import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1], safe="/"))' "${rel}")"
  mkdir -p "$(dirname "${rel}")"
  curl -fsSL --globoff "${BASE_URL}/${encoded}" -o "${rel}"
  echo "updated ${rel}"
}

fetch_file "src/app/page.tsx"
fetch_file "src/components/login-form.tsx"
fetch_file "src/components/client-frame.tsx"
fetch_file "src/components/client-nav.tsx"
fetch_file "src/components/portal-body.tsx"
fetch_file "src/components/document-board.tsx"
fetch_file "src/components/contract-consent.tsx"
fetch_file "src/app/c/[caseId]/documents/page.tsx"
fetch_file "src/app/c/[caseId]/contracts/page.tsx"

git add \
  src/app/page.tsx \
  src/components/login-form.tsx \
  src/components/client-frame.tsx \
  src/components/client-nav.tsx \
  src/components/portal-body.tsx \
  src/components/document-board.tsx \
  src/components/contract-consent.tsx \
  "src/app/c/[caseId]/documents/page.tsx" \
  "src/app/c/[caseId]/contracts/page.tsx"

git status
git -c user.email="master@office-minami.net" -c user.name="master MINAMI" commit -m "顧問先画面の文言と進み方をわかりやすくする"
git push -u origin HEAD

echo "完了: ブランチ ${BRANCH_NEW} を push しました。デプロイはしていません。"
echo "確認は見本案件のリンクで、番号入力→書類→契約の順に見てください。"
