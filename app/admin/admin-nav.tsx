"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, type ReactNode } from "react"
import { Logo } from "@/components/logo"
import { LogoutIcon } from "@/components/icons"

export type AdminCounts = {
  applications: number
  reports: number
  payouts: number
}

export type AdminNavT = {
  badge: string
  toApp: string
  logout: string
  groupDaily: string
  groupData: string
  groupSystem: string
  labels: Record<string, string>
}

function Ico({ name }: { name: string }) {
  const p: Record<string, ReactNode> = {
    overview: <path d="M3 3h7v7H3zM14 3h7v4h-7zM14 10h7v11h-7zM3 14h7v7H3z" />,
    applications: <path d="M4 4h12l4 4v12H4zM14 4v5h5" />,
    reports: <path d="M4 21V4h12l-2 4 2 4H6" />,
    payouts: <path d="M3 6h18v12H3zM3 10h18M7 15h4" />,
    leads: <path d="M16 11a4 4 0 10-8 0 4 4 0 008 0zM3 21a7 7 0 0114 0M19 8v6M22 11h-6" />,
    djs: <path d="M9 18V5l10-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zm10-2a3 3 0 11-6 0 3 3 0 016 0z" />,
    users: <path d="M17 20a5 5 0 00-10 0M12 11a4 4 0 100-8 4 4 0 000 8z" />,
    bookings: <path d="M4 5h16v16H4zM4 9h16M8 3v4M16 3v4" />,
    agents: <path d="M12 3l2.5 6L21 11l-6.5 2L12 21l-2.5-8L3 11l6.5-2z" />,
    log: <path d="M4 6h16M4 12h16M4 18h10" />,
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="flex-none"
    >
      {p[name]}
    </svg>
  )
}

export function AdminNav({
  counts,
  t,
  children,
}: {
  counts: AdminCounts
  t: AdminNavT
  children: ReactNode
}) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  const daily = [
    { key: "overview", href: "/admin" },
    { key: "applications", href: "/admin/aanvragen", badge: counts.applications },
    { key: "reports", href: "/admin/meldingen", badge: counts.reports },
    { key: "payouts", href: "/admin/uitbetalingen", badge: counts.payouts },
    { key: "leads", href: "/admin/aanmeldingen" },
  ]
  const data = [
    { key: "djs", href: "/admin/djs" },
    { key: "users", href: "/admin/gebruikers" },
    { key: "bookings", href: "/admin/boekingen" },
  ]
  const system = [
    { key: "agents", href: "/admin/agents" },
    { key: "log", href: "/admin/logboek" },
  ]

  const isActive = (href: string) =>
    href === "/admin" ? path === "/admin" : path.startsWith(href)

  const Item = ({
    item,
  }: {
    item: { key: string; href: string; badge?: number }
  }) => {
    const active = isActive(item.href)
    return (
      <Link
        href={item.href}
        onClick={close}
        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
          active
            ? "bg-[linear-gradient(90deg,rgba(255,106,0,.16),rgba(255,106,0,.04))] text-foreground"
            : "text-muted hover:bg-surface-2 hover:text-foreground"
        }`}
      >
        <span className={active ? "text-brand" : "text-muted"}>
          <Ico name={item.key} />
        </span>
        <span className="flex-1">{t.labels[item.key]}</span>
        {item.badge ? (
          <span className="min-w-5 rounded-full bg-brand px-2 py-0.5 text-center text-xs font-bold text-black">
            {item.badge}
          </span>
        ) : null}
      </Link>
    )
  }

  const Group = ({ label }: { label: string }) => (
    <p className="px-3 pb-1 pt-4 text-[10.5px] font-medium uppercase tracking-wider text-muted">
      {label}
    </p>
  )

  return (
    <div className="flex min-h-dvh">
      {/* Zijbalk / off-canvas op mobiel */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-border bg-[linear-gradient(180deg,#121216,#0d0d10)] transition-transform md:sticky md:top-0 md:z-10 md:h-dvh md:w-60 md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2 px-4 py-4 safe-top">
          <Logo />
          <span className="ml-auto rounded-full border border-brand/40 bg-brand/10 px-2.5 py-0.5 text-[11px] font-medium text-brand">
            {t.badge}
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 pb-2">
          <Group label={t.groupDaily} />
          {daily.map((i) => (
            <Item key={i.key} item={i} />
          ))}
          <Group label={t.groupData} />
          {data.map((i) => (
            <Item key={i.key} item={i} />
          ))}
          <Group label={t.groupSystem} />
          {system.map((i) => (
            <Item key={i.key} item={i} />
          ))}
        </nav>
        <div className="border-t border-border p-2 safe-bottom">
          <Link
            href="/discover"
            onClick={close}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-surface-2 hover:text-foreground"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8" /></svg>
            {t.toApp}
          </Link>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition hover:bg-surface-2 hover:text-foreground"
            >
              <LogoutIcon className="h-[18px] w-[18px]" />
              {t.logout}
            </button>
          </form>
        </div>
      </aside>

      {/* Backdrop op mobiel */}
      {open && (
        <div
          onClick={close}
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
        />
      )}

      {/* Hoofdkolom */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-border bg-surface px-4 py-3 safe-top md:hidden">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-2 text-foreground"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <span className="font-display font-extrabold tracking-tight">{t.badge}</span>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  )
}
