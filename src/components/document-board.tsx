"use client"

import { useState } from "react"
import { DocUpload } from "@/components/doc-upload"
import { StatusBadge } from "@/components/status-badge"
import { docRank } from "@/lib/format"

type Item = {
  id: string
  title: string
  hint: string
  summary: string
  required: boolean
  status: string
  rejectReason: string
  sampleName: string
  sampleUrl: string
  sortOrder: number
}

function needsClient(status: string) {
  return status === "未提出" || status === "再提出"
}

export function DocumentBoard({ caseId, items, works = true }: { caseId: string; items: Item[]; works?: boolean }) {
  const [showAll, setShowAll] = useState(false)
  const [overrides, setOverrides] = useState<Record<string, string>>({})
  const [kept, setKept] = useState<string[]>([])
  const docs = items
    .map((item) => ({ ...item, status: overrides[item.id] ?? item.status }))
    .sort((a, b) => docRank(a.status) - docRank(b.status) || a.sortOrder - b.sortOrder)
  const todo = docs.filter((item) => needsClient(item.status))
  const visible = showAll ? docs : docs.filter((item) => needsClient(item.status) || kept.includes(item.id))

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm">
          {todo.length === 0
            ? "いま送る書類はありません。すべて届いたものは事務所が確認します。"
            : `いま送る書類は ${todo.length}件です。上から順に進めてください。`}
        </p>
        <button
          type="button"
          className="h-10 rounded-full border bg-card px-3 text-sm font-medium"
          onClick={() => setShowAll((value) => !value)}
        >
          {showAll ? "送る書類だけ" : "すべての書類"}
        </button>
      </div>
      {visible.length === 0 ? (
        <p className="rounded-xl bg-secondary px-4 py-4 text-sm">
          確認中・受領済の書類は、「すべての書類」で見られます。
        </p>
      ) : (
        <ul className="grid list-none gap-4 p-0 md:grid-cols-2">
          {visible.map((item, index) => {
            const waived = item.status === "今回は不要"
            const keireki = item.title.includes("工事経歴")
            const todoIndex = todo.findIndex((candidate) => candidate.id === item.id)
            const next = todoIndex >= 0 ? todo[todoIndex + 1] : undefined
            const needsAction = needsClient(item.status)
            return (
              <li
                id={`doc-${item.id}`}
                key={item.id}
                className={`scroll-mt-24 rounded-2xl border bg-card p-4 shadow-sm ${
                  needsAction ? "border-red-300 ring-1 ring-red-200" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">No.{index + 1}</p>
                    <h2 className="text-lg font-semibold">{item.title}</h2>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p className="mt-2 text-sm">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      item.required ? "bg-sky-100 text-sky-900" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {item.required ? "必須" : "任意"}
                  </span>
                  {needsAction ? (
                    <span className="ml-2 text-xs font-semibold text-red-700">いま送る</span>
                  ) : null}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.summary || item.hint}</p>
                {item.rejectReason ? (
                  <p className="mt-3 rounded-xl bg-red-50 px-3 py-3 text-sm font-medium text-red-800">
                    直してほしい点：{item.rejectReason}
                  </p>
                ) : null}
                {item.sampleUrl ? (
                  <a
                    className="mt-3 inline-flex min-h-11 items-center rounded-xl border px-3 text-sm font-semibold no-underline"
                    href={item.sampleUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {item.sampleName || "見本を開く"}
                  </a>
                ) : null}
                <div className="mt-4">
                  {waived ? (
                    <p className="rounded-xl bg-slate-100 px-3 py-3 text-sm">この書類は今回は不要です。</p>
                  ) : keireki && works ? (
                    <a
                      className="flex min-h-14 items-center justify-center rounded-2xl bg-primary px-3 text-center text-base font-semibold text-primary-foreground no-underline"
                      href={`/c/${caseId}/works`}
                    >
                      工事経歴を入力する
                    </a>
                  ) : keireki ? (
                    <p className="rounded-xl bg-slate-100 px-3 py-3 text-sm">
                      この手続きでは工事経歴の入力は不要です。
                    </p>
                  ) : (
                    <DocUpload
                      itemId={item.id}
                      done={item.status === "受領済" || item.status === "確認中"}
                      next={needsClient(item.status) && next ? { id: next.id, title: next.title } : null}
                      onAccepted={(status) => {
                        setOverrides((current) => ({ ...current, [item.id]: status }))
                        setKept((current) => (current.includes(item.id) ? current : [...current, item.id]))
                      }}
                    />
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
