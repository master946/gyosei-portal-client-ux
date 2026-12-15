import { office } from "@/lib/constants"
import { customerLineUrl } from "@/lib/customer-line"

export const dynamic = "force-dynamic"

export const metadata = { title: "工事経歴入力（専用アプリ）" }

export default async function HomePage() {
  const lineUrl = await customerLineUrl()
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-4 py-12">
      <h1 className="text-2xl font-semibold leading-snug">
        {office.name} 工事経歴入力（専用アプリ）
      </h1>
      <p className="mt-4 text-base leading-relaxed">
        事務所から届いたリンクを開いてください。この画面だけでは入れません。
      </p>
      <ol className="mt-6 space-y-2 rounded-2xl border bg-card px-4 py-4 text-sm leading-relaxed">
        <li>1. 事務所からのリンクを開く</li>
        <li>2. 4けたの番号を入れる</li>
        <li>3. 赤い枠の書類から順に送る</li>
      </ol>
      <a
        href={lineUrl}
        target="_blank"
        rel="noopener"
        className="mt-8 block rounded-xl bg-primary px-4 py-3 text-center font-semibold text-primary-foreground"
      >
        LINEで相談する
      </a>
      <a href="/admin/login" className="mt-10 text-sm text-muted-foreground">
        事務所のログイン
      </a>
    </main>
  )
}
