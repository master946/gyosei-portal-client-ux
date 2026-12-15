import Link from "next/link"
import { ClientFrame } from "@/components/client-frame"
import { getCaseGate } from "@/lib/access"
import { prisma } from "@/lib/db"

export const metadata = { title: "保管中の契約" }

export default async function ClientContractsPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params
  const gate = await getCaseGate(caseId)
  const rows =
    gate.kind === "ok"
      ? await prisma.contract.findMany({
          where: { companyId: gate.record.companyId, status: { in: ["SIGNED", "APPROVED", "COMPLETED"] } },
          orderBy: { createdAt: "asc" },
        })
      : []
  return (
    <ClientFrame caseId={caseId}>
      {() => (
        <section className="space-y-3 rounded-2xl border bg-card p-4">
          <h1 className="text-xl font-semibold">保管中の契約</h1>
          {rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">まだ保管されている契約はありません。</p>
          ) : null}
          <ul className="space-y-3">
            {rows.map((contract) => (
              <li key={contract.id} className="border-b pb-3">
                <p className="font-medium">{contract.title}</p>
                <a className="text-sm text-primary" href={`/api/client/contracts/${contract.id}/pdf`}>
                  PDFを開く
                </a>
              </li>
            ))}
          </ul>
          <Link className="inline-block text-sm text-primary" href={`/c/${caseId}/contract`}>
            確認が必要な契約
          </Link>
        </section>
      )}
    </ClientFrame>
  )
}
