import { DocumentBoard } from "@/components/document-board"
import { ClientFrame } from "@/components/client-frame"

export const metadata = { title: "書類を送る" }

export default async function DocumentsPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params
  return (
    <ClientFrame caseId={caseId}>
      {(record) => (
        <div className="space-y-4">
          <h1 className="text-2xl font-semibold">書類を送る</h1>
          <p className="text-sm text-muted-foreground">
            赤い枠が「いま送ること」です。写真かPDFで送れます。上から順に進めてください。
          </p>
          <DocumentBoard caseId={caseId} items={record.items} works={record.worksEnabled} />
        </div>
      )}
    </ClientFrame>
  )
}
