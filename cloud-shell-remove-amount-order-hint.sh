#!/usr/bin/env bash
# 工事経歴書の「請負代金の大きい順に入れてください。」を消し、既存データからも外す
set -euo pipefail

if [[ -d "${HOME}/gyosei-portal-fix/.git" ]]; then
  REPO_DIR="${HOME}/gyosei-portal-fix"
elif [[ -d "${HOME}/gyosei-portal/.git" ]]; then
  REPO_DIR="${HOME}/gyosei-portal"
else
  echo "gyosei-portal が見つかりません。"
  exit 1
fi

cd "${REPO_DIR}"
git fetch origin
git checkout cursor/client-ux-friendly-2026-12-16
git reset --hard origin/cursor/client-ux-friendly-2026-12-16

python3 <<'PY'
from pathlib import Path

checklist = Path("src/lib/checklist.ts")
text = checklist.read_text(encoding="utf-8")
old = '    summary: "請負代金の大きい順に入れてください。",\n'
if old not in text:
    raise SystemExit("checklist.ts に対象の summary がありません。")
checklist.write_text(text.replace(old, ""), encoding="utf-8")
print("updated src/lib/checklist.ts")

board = Path("src/components/document-board.tsx")
src = board.read_text(encoding="utf-8")
needle = "{item.summary || item.hint}"
replacement = '{item.summary === "請負代金の大きい順に入れてください。" ? item.hint : item.summary || item.hint}'
if needle not in src:
    # 既に直している／別表現のとき
    if '請負代金の大きい順に入れてください。' in src:
        print("document-board.tsx は既に除外あり")
    else:
        raise SystemExit("document-board.tsx の表示箇所が見つかりません。")
else:
    board.write_text(src.replace(needle, replacement, 1), encoding="utf-8")
    print("updated src/components/document-board.tsx")
PY

git add src/lib/checklist.ts src/components/document-board.tsx
git status
git -c user.email="master@office-minami.net" -c user.name="master MINAMI" commit -m "工事経歴書で金額順の手入力案内をやめる。並びは事務所側で揃える。"
git push origin HEAD

echo "コードを Origin に載せました。次にデプロイします。"
gcloud run deploy gyosei-portal --source . --region asia-northeast1 --project fair-station-514715-c5 --update-env-vars PUBLIC_BASE_URL=https://portal.office-minami.net

echo "完了。見本案件の工事経歴書カードから『請負代金の大きい順』が消えているか確認してください。"
