import { DocumentBoard } from "@/components/document-board"
import { office } from "@/lib/constants"
import { customerLineUrl } from "@/lib/customer-line"
import type { CaseRecord } from "@/lib/access"

export async function PortalBody({ caseId, record }: { caseId: string; record: CaseRecord }) {
  const lineUrl = await customerLineUrl()
  const docs = [...record.items].filter((item) => item.status !== "今回は不要")
  const total = docs.length
  const received = docs.filter((item) => item.status === "受領済").length
  const checking = docs.filter((item) => item.status === "確認中").length
  const pending = docs.filter((item) => item.status === "未提出" || item.status === "再提出").length
  const progress = total ? Math.round(((received + checking) / total) * 100) : 0
  const steps = [record.step1, record.step2, record.step3, record.step4, record.step5]
    .map((label, index) => ({ label, number: index + 1 }))
    .filter((step) => step.label.trim())

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border bg-card p-4">
        <p className="text-sm text-muted-foreground">会社名</p>
        <p className="text-2xl font-semibold">{record.companyName} 様</p>
        <p className="text-sm">{record.caseTitle}</p>
        <p className="mt-3 text-sm">
          いまの状況：<span className="font-semibold text-orange-700">{record.statusText}</span>
        </p>
        <ol
          className="mt-4 grid gap-1 text-center text-[11px]"
          style={{ gridTemplateColumns: `repeat(${Math.max(steps.length, 1)}, minmax(0, 1fr))` }}
        >
          {steps.map((step) => (
            <li
              key={step.number}
              className={
                step.number === record.currentStep ? "font-semibold text-foreground" : "text-muted-foreground"
              }
            >
              <span
                className={`mx-auto mb-1 flex size-7 items-center justify-center rounded-full border ${
                  step.number === record.currentStep ? "border-amber-500 bg-amber-500 text-white" : ""
                }`}
              >
                {step.number}
              </span>
              {step.label}
            </li>
          ))}
        </ol>
        <p
          className={`mt-4 rounded-xl px-3 py-3 text-sm font-medium ${
            pending > 0 ? "bg-red-50 text-red-900" : "bg-emerald-50 text-emerald-900"
          }`}
        >
          {pending > 0
            ? `次にやること：下の赤い枠の書類（未提出・再提出）から送ってください。残り${pending}件です。`
            : "必要な書類はすべて提出済みです。"}
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <div className="rounded-xl bg-secondary px-3 py-3 text-center">
            <p className="text-xs">これから送る</p>
            <p className="text-2xl font-semibold text-red-700">{pending}件</p>
          </div>
          <div className="rounded-xl bg-secondary px-3 py-3 text-center">
            <p className="text-xs">事務所が確認中</p>
            <p className="text-2xl font-semibold text-amber-700">{checking}件</p>
          </div>
          <div className="rounded-xl bg-secondary px-3 py-3 text-center">
            <p className="text-xs">受領済</p>
            <p className="text-2xl font-semibold text-emerald-700">{received}件</p>
          </div>
        </div>
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-sm">
          <p className="font-semibold">事務所からのご案内</p>
          <p className="mt-1 whitespace-pre-wrap">
            {record.guideMessage || "まずは未提出・再提出が必要な書類をご準備ください。"}
          </p>
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between text-sm font-semibold">
          <span>書類提出の進捗</span>
          <span>
            受領 {received} / 確認中 {checking} / 全{total}件
          </span>
        </div>
        <div className="h-4 overflow-hidden rounded-full bg-secondary">
          <div
            className="flex h-full items-center justify-center bg-emerald-600 text-[11px] text-white"
            style={{ width: `${progress}%` }}
          >
            {progress > 12 ? `${progress}%` : ""}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">いま送る書類</h2>
            <p className="text-sm text-muted-foreground">赤い枠から、上から順に送るとスムーズです。</p>
          </div>
          {pending > 0 ? (
            <a
              className="shrink-0 rounded-full bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
              href={`/c/${caseId}/documents`}
            >
              書類一覧へ
            </a>
          ) : null}
        </div>
        <DocumentBoard caseId={caseId} items={record.items} works={record.worksEnabled} />
      </section>

      <section className="rounded-2xl border bg-card p-4 text-sm">
        <h2 className="text-center text-base font-semibold">困ったとき・紙で送るとき</h2>
        <p className="mt-2 text-center text-muted-foreground">{office.footerText}</p>
        <p className="mt-3 whitespace-pre-wrap rounded-xl bg-secondary px-3 py-3">
          郵送先ご住所（紙でのご提出）{"\n"}
          {office.address}
          {"\n"}
          {office.name} 行
        </p>
        <a
          href={office.phoneHref}
          className="mt-3 block rounded-xl border px-3 py-3 text-center font-semibold"
        >
          電話で相談する {office.phone}
        </a>
        <a
          href={office.mobileHref}
          className="mt-2 block rounded-xl border px-3 py-3 text-center font-semibold"
        >
          携帯 {office.mobile}
        </a>
        <a
          href={lineUrl}
          target="_blank"
          rel="noopener"
          className="mt-2 block rounded-xl border px-3 py-3 text-center font-semibold"
        >
          LINEで相談する
        </a>
      </section>
    </div>
  )
}
