import { redirect } from "next/navigation"
import Link from "next/link"
import { getProfile } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { formatEuro } from "@/lib/utils/pricing"
import { getI18n } from "@/lib/i18n"
import { dict } from "../i18n"
import { AdminShell, PageHead } from "../admin-shell"
import { Panel, Table, Pill } from "../admin-ui"

export const dynamic = "force-dynamic"

const STATUSES = [
  "pending",
  "accepted",
  "paid",
  "completed",
  "declined",
  "cancelled",
] as const

const TONE: Record<string, "neutral" | "ok" | "warn" | "bad"> = {
  pending: "warn",
  accepted: "neutral",
  paid: "ok",
  completed: "ok",
  declined: "bad",
  cancelled: "bad",
}

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") redirect("/admin/login")

  const { status } = await searchParams
  const active: (typeof STATUSES)[number] | "all" = STATUSES.includes(
    (status ?? "") as (typeof STATUSES)[number],
  )
    ? (status as (typeof STATUSES)[number])
    : "all"
  const { locale } = await getI18n()
  const d = dict[locale]

  const admin = createAdminClient()
  let q = admin
    .from("bookings")
    .select(
      "id, status, total, service_fee, event_date, start_time, end_time, city, venue_name, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(200)
  if (active !== "all") q = q.eq("status", active)
  const { data } = await q
  const rows = data ?? []

  const fmtTime = (t: string | null) => (t ? t.slice(0, 5) : null)
  const timeRange = (s: string | null, e: string | null) => {
    const a = fmtTime(s)
    const b = fmtTime(e)
    return a && b ? `${a} - ${b}` : (a ?? b ?? "-")
  }

  const Tab = ({ value, label }: { value: string; label: string }) => {
    const on = active === value
    return (
      <Link
        href={value === "all" ? "/admin/boekingen" : `/admin/boekingen?status=${value}`}
        className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
          on
            ? "bg-brand text-black"
            : "border border-border text-muted hover:text-foreground"
        }`}
      >
        {label}
      </Link>
    )
  }

  return (
    <AdminShell>
      <PageHead title={d.nav.bookings} subtitle={d.bookingsSubtitle} />
      <div className="mb-3 flex flex-wrap gap-2">
        <Tab value="all" label={d.filterAll} />
        {STATUSES.map((s) => (
          <Tab key={s} value={s} label={d.statusLabels[s] ?? s} />
        ))}
      </div>
      <Panel title={d.nResults.replace("{n}", String(rows.length))}>
        <Table
          head={[d.colDate, d.colTime, d.colCity, d.colStatus, d.colTotal, d.colFee]}
          rows={rows.map((b) => [
            b.event_date ?? "-",
            timeRange(b.start_time, b.end_time),
            b.city ?? b.venue_name ?? "-",
            <Pill key={b.id} tone={TONE[b.status] ?? "neutral"}>
              {d.statusLabels[b.status] ?? b.status}
            </Pill>,
            formatEuro(b.total ?? 0),
            formatEuro(b.service_fee ?? 0),
          ])}
          empty={d.emptyBookings}
        />
      </Panel>
    </AdminShell>
  )
}
