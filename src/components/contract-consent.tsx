"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SignaturePad } from "@/components/signature-pad"

type Pending = {
  id: string
  title: string
  renderedText: string
  clauses: string[]
  acked: string[]
  current: boolean
}

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  const data = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) throw new Error(data.error ?? "処理できませんでした。")
  return data
}

export function ContractConsent({
  caseId,
  initial,
  otpMailReady,
}: {
  caseId: string
  initial: Pending[]
  otpMailReady: boolean
}) {
  const [contracts, setContracts] = useState<Pending[]>(initial)
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [code, setCode] = useState("")
  const [verified, setVerified] = useState(false)
  const [name, setName] = useState("")
  const [title, setTitle] = useState("")
  const [signature, setSignature] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const allAcked =
    contracts.length > 0 &&
    contracts.every((contract) => contract.clauses.every((clause) => contract.acked.includes(clause)))
  const current = contracts.every((contract) => contract.current)

  async function ack(contract: Pending, clauseId: string) {
    setError("")
    setPending(true)
    try {
      await postJson(`/api/client/contracts/${contract.id}/ack`, { clauseId })
      setContracts((rows) =>
        rows.map((row) => (row.id === contract.id ? { ...row, acked: [...row.acked, clauseId] } : row)),
      )
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "チェックできませんでした。")
    } finally {
      setPending(false)
    }
  }

  async function sendCode() {
    if (contracts.length === 0) return
    setError("")
    setPending(true)
    try {
      await postJson("/api/client/contracts/otp/send", { contractIds: contracts.map((contract) => contract.id) })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "送れませんでした。")
    } finally {
      setPending(false)
    }
  }

  async function verify() {
    setError("")
    setPending(true)
    try {
      await postJson("/api/client/contracts/otp/verify", { code })
      setVerified(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "確認できませんでした。")
    } finally {
      setPending(false)
    }
  }

  async function consent() {
    if (contracts.length === 0) return
    setError("")
    setPending(true)
    try {
      await postJson("/api/client/contracts/consent", {
        contractIds: contracts.map((contract) => contract.id),
        signerName: name,
        signerTitle: title,
        signaturePng: signature ?? undefined,
      })
      setDone(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "同意できませんでした。")
    } finally {
      setPending(false)
    }
  }

  if (done) {
    return (
      <section className="rounded-2xl border bg-card p-4">
        <h1 className="text-xl font-semibold">同意を受け付けました</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          事務所の確認のあと、契約が有効になります。
        </p>
        <Link className="mt-4 inline-block text-primary" href={`/c/${caseId}/contracts`}>
          保管中の契約を開く
        </Link>
      </section>
    )
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border bg-card p-4">
        <h1 className="text-xl font-semibold">契約の確認</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          本文を読み、重要事項を1つずつ確認して同意します。署名は任意です。
        </p>
        <ol className="mt-4 grid grid-cols-4 gap-2 text-center text-[11px]">
          {[
            { n: 1, label: "読む", on: true },
            { n: 2, label: "チェック", on: allAcked },
            { n: 3, label: "確認コード", on: verified },
            { n: 4, label: "同意", on: done },
          ].map((step) => (
            <li key={step.n} className={step.on ? "font-semibold text-foreground" : "text-muted-foreground"}>
              <span
                className={`mx-auto mb-1 flex size-7 items-center justify-center rounded-full border ${
                  step.on ? "border-amber-500 bg-amber-500 text-white" : ""
                }`}
              >
                {step.n}
              </span>
              {step.label}
            </li>
          ))}
        </ol>
      </section>
      {error ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {contracts.length === 0 ? (
        <section className="rounded-2xl border bg-card p-4">
          <p>確認が必要な契約はありません。</p>
          <Link className="mt-3 inline-block text-primary" href={`/c/${caseId}/contracts`}>
            保管中の契約
          </Link>
        </section>
      ) : null}
      {contracts.map((contract) => (
        <section key={contract.id} className="space-y-3 rounded-2xl border bg-card p-4">
          <h2 className="text-lg font-semibold">{contract.title}</h2>
          {!contract.current ? (
            <p className="text-sm text-destructive">文章が更新されました。事務所へご連絡ください。</p>
          ) : null}
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl bg-muted p-3 text-sm">
            {contract.renderedText}
          </pre>
          <p className="text-sm font-medium">重要事項（上から順にチェック）</p>
          <ul className="space-y-2">
            {contract.clauses.map((clause, index) => {
              const checked = contract.acked.includes(clause)
              const previous = index === 0 || contract.acked.includes(contract.clauses[index - 1] ?? "")
              return (
                <li key={clause}>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={pending || checked || !previous || !contract.current}
                      onChange={() => ack(contract, clause)}
                    />
                    {clause} を確認した
                  </label>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      {contracts.length > 0 ? (
        <section className="space-y-3 rounded-2xl border bg-card p-4">
          <h2 className="font-semibold">確認コード</h2>
          <p className="text-sm text-muted-foreground">
            重要事項のチェックがすべて終わると、メールへ確認コードを送れます。
          </p>
          {otpMailReady ? (
            <Button type="button" disabled={pending || !allAcked || !current} onClick={sendCode}>
              確認コードを送る
            </Button>
          ) : (
            <p>確認コードを送れません（設定待ち）</p>
          )}
          <p className="text-sm text-muted-foreground">1日に1通までです。5分後と15分後にもう一度送れます。</p>
          <Input
            value={code}
            onChange={(event) => setCode(event.target.value)}
            inputMode="numeric"
            maxLength={6}
            placeholder="6けた"
            aria-label="メールに届いた確認コード"
          />
          <Button type="button" variant="outline" disabled={pending || code.length !== 6} onClick={verify}>
            コードを確認
          </Button>
          <label className="block text-sm">
            氏名
            <Input className="mt-1" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="block text-sm">
            役職
            <Input className="mt-1" value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <p className="text-sm">署名（任意）</p>
          <SignaturePad onChange={setSignature} />
          <Button
            type="button"
            size="xl"
            className="w-full"
            disabled={pending || !verified || !allAcked || !current || !name.trim()}
            onClick={consent}
          >
            同意して契約する
          </Button>
        </section>
      ) : null}
    </div>
  )
}
