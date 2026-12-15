"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const items = [
  { href: "", label: "いま" },
  { href: "/documents", label: "書類を送る" },
  { href: "/works", label: "工事の入力" },
  { href: "/contract", label: "契約の確認" },
]

export function ClientNav({ caseId, works }: { caseId: string; works: boolean }) {
  const pathname = usePathname()
  const links = works ? items : items.filter((item) => item.href !== "/works")
  return (
    <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 backdrop-blur md:hidden">
      <ul
        className={cn(
          "mx-auto grid max-w-lg pb-[env(safe-area-inset-bottom)]",
          links.length >= 4 ? "grid-cols-4" : links.length === 3 ? "grid-cols-3" : "grid-cols-2",
        )}
      >
        {links.map((item) => {
          const href = `/c/${caseId}${item.href}`
          const active = item.href === "" ? pathname === href : pathname.startsWith(href)
          return (
            <li key={item.label}>
              <Link
                href={href}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-sm",
                  active ? "font-semibold text-primary" : "text-muted-foreground",
                )}
              >
                <span className={cn("h-1 w-6 rounded-full", active ? "bg-primary" : "bg-transparent")} />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
