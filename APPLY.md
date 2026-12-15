# 顧問先画面の文言・進み方の調整（確認用）

対象ブランチ: `cursor/contract-issuance-016f`  
終わり: 確認まで（デプロイは所長）

## ねらい

- 「次に何をすればよいか」を画面の上で短く示す
- 事務所向けの言い回し（お客様名など）を、顧問先が見る画面ではやめる
- 下のメニューとヘッダーを、いま／書類を送る／工事の入力／契約の確認にそろえる
- 契約は 読む → チェック → 確認コード → 同意 の4段を見せる

## 当て方（Cloud Shell・Origin）

```bash
cd ~/gyosei-portal
git fetch origin
git checkout cursor/contract-issuance-016f
# このフォルダの src/ 以下を、リポジトリの同じパスへ上書き
# 例: scp / ローカルからコピーしたあと
git status
git add src/app/page.tsx src/components/login-form.tsx src/components/client-frame.tsx \
  src/components/client-nav.tsx src/components/portal-body.tsx src/components/document-board.tsx \
  src/components/contract-consent.tsx \
  "src/app/c/[caseId]/documents/page.tsx" \
  "src/app/c/[caseId]/contracts/page.tsx"
git commit -m "顧問先画面の文言と進み方をわかりやすくする"
git push origin HEAD
```

デプロイはしない。確認は、見本案件のリンクで番号入力 → 書類一覧 →（契約があれば）契約画面。

## 変えたファイル

- `src/app/page.tsx`
- `src/components/login-form.tsx`
- `src/components/client-frame.tsx`
- `src/components/client-nav.tsx`
- `src/components/portal-body.tsx`
- `src/components/document-board.tsx`
- `src/components/contract-consent.tsx`
- `src/app/c/[caseId]/documents/page.tsx`
- `src/app/c/[caseId]/contracts/page.tsx`

## 手元の置き場

`C:\Users\minam\repos\gyosei-portal-client-ux\`
