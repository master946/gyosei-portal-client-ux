"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ExampleLine, FieldLabel } from "@/components/form-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function LoginForm({ caseId }: { caseId: string }) {
  const router = useRouter()
  const [passcode, setPasscode] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const field = event.currentTarget.querySelector<HTMLInputElement>("#passcode")
    const typed = field?.value || passcode
    setPending(true)
    setError("")
    try {
      const res = await fetch("/api/auth/client", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseId, passcode: typed }),
      })
      const data = (await res.json()) as { error?: string; next?: string | null }
      if (!res.ok) {
        setError(data.error ?? "番号を確認してください。")
        setPending(false)
        return
      }
      if (data.next) router.push(data.next)
      else router.refresh()
    } catch {
      setError("通信できませんでした。電波の良いところで、もう一度お試しください。")
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <FieldLabel required htmlFor="passcode">
          4けたの番号
        </FieldLabel>
        <ExampleLine>0123</ExampleLine>
        <Input
          id="passcode"
          value={passcode}
          onChange={(event) => setPasscode(event.target.value)}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          maxLength={4}
          enterKeyHint="go"
          required
          className="text-center text-2xl font-normal tracking-[0.4em] text-foreground"
          aria-invalid={Boolean(error)}
        />
        <p className="text-sm text-muted-foreground">
          先頭の0もそのまま入れてください。番号は事務所からお伝えしたものです。
        </p>
      </div>
      {error ? (
        <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="xl" className="w-full" disabled={pending}>
        {pending ? "確認しています" : "番号を入れて進む"}
      </Button>
    </form>
  )
}
