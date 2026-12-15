import type { ReactNode } from "react"
import { notFound } from "next/navigation"
import { office } from "@/lib/constants"
import { prisma } from "@/lib/db"
import { getCaseGate } from "@/lib/access"
import { ClientNav } from "@/components/client-nav"
import { ProcedureSwitch } from "@/components/procedure-switch"
import { LoginForm } from "@/components/login-form"
import { LogoutButton } from "@/components/logout-button"
import type { CaseRecord } from "@/lib/access"

export async function ClientFrame({
  caseId,
  children,
}: {
  caseId: string
  children: (record: CaseRecord) => ReactNode
}) {
  const gate = await getCaseGate(caseId)
  if (gate.kind === "missing") notFound()
  if (gate.kind === "login") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center px-4 py-10">
        <p className="text-sm text-muted-foreground">{office.name}</p>
        <h1 className="mt-2 text-2xl font-semibold leading-snug">{gate.companyName} 様</h1>
        <p className="mt-2 text-muted-foreground">{gate.caseTitle}</p>
        <div className="mt-6 rounded-2xl border bg-card px-4 py-4 text-sm leading-relaxed">
          <p className="font-medium">はじめに</p>
          <ol className="mt-2 space-y-1 text-muted-foreground">
            <li>1. 下に、事務所からお伝えした4けたの番号を入れる</li>
            <li>2. 「番号を入れて進む」を押す</li>
            <li>3. 赤い枠の書類から順に送る</li>
          </ol>
        </div>
        <p className="mt-6 text-base">事務所からお伝えした4けたの番号を入力してください。</p>
        <div className="mt-4">
          <LoginForm caseId={caseId} />
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          番号がわからないときは
          <a className="ml-2 font-medium text-primary" href={office.phoneHref}>
            {office.phone}
          </a>
          <a className="ml-2 font-medium text-primary" href={office.mobileHref}>
            携帯 {office.mobile}
          </a>
          <span className="block">{office.hours}</span>
          <span className="block">書類の提出は専用アプリからいつでもできます。</span>
        </p>
      </main>
    )
  }

  const pendingContracts = await prisma.contract.count({
    where: { companyId: gate.record.companyId, status: "ISSUED" },
  })
  const procedures = await prisma.case.findMany({
    where: { companyId: gate.record.companyId, clientClosedAt: null },
    orderBy: { createdAt: "asc" },
    select: { id: true, caseTitle: true, statusText: true, kind: true },
  })

  return (
    <div className="mx-auto min-h-dvh w-full max-w-lg md:max-w-5xl">
      <header className="no-print sticky top-0 z-20 bg-primary px-4 py-3 text-primary-foreground">
        <p className="text-xs text-primary-foreground/70">{office.name}</p>
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{gate.record.companyName}</p>
            <p className="truncate text-sm text-primary-foreground/90">{gate.record.caseTitle}</p>
          </div>
          <div className="hidden items-center gap-1 md:flex">
            <a className="rounded-full px-3 py-1 text-sm font-medium hover:bg-white/10" href={`/c/${caseId}`}>
              いま
            </a>
            <a className="rounded-full px-3 py-1 text-sm font-medium hover:bg-white/10" href={`/c/${caseId}/documents`}>
              書類を送る
            </a>
            {gate.record.worksEnabled ? (
              <a className="rounded-full px-3 py-1 text-sm font-medium hover:bg-white/10" href={`/c/${caseId}/works`}>
                工事の入力
              </a>
            ) : null}
            <a className="rounded-full px-3 py-1 text-sm font-medium hover:bg-white/10" href={`/c/${caseId}/contract`}>
              契約の確認
            </a>
          </div>
          <LogoutButton next={`/c/${caseId}`} className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground" />
        </div>
      </header>
      <main className="space-y-4 px-4 py-5 pb-28 md:pb-10">
        <ProcedureSwitch currentId={caseId} procedures={procedures} />
        {pendingContracts > 0 ? (
          <a
            className="block rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm"
            href={`/c/${caseId}/contract`}
          >
            はじめに、確認が必要な契約があります。内容を確認して同意してください。
          </a>
        ) : null}
        {gate.record.clientClosedAt ? (
          <section className="rounded-2xl border bg-card p-4">
            <h1 className="text-xl font-semibold">この手続きは終了しました</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {procedures.length > 0
                ? "上のタブから、まだ続く手続きを開けます。"
                : "再度開くときは、事務所へご連絡ください。"}
            </p>
          </section>
        ) : (
          children(gate.record)
        )}
      </main>
      <ClientNav caseId={caseId} works={gate.record.worksEnabled} />
    </div>
  )
}
