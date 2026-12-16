import { redirect } from "next/navigation"
import Link from "next/link"
import { getProfile } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"
import { formatEuro } from "@/lib/utils/pricing"
import { roleLabel } from "@/lib/roles"
import { getI18n } from "@/lib/i18n"
import { startOfMonthISO } from "@/lib/dj-tier"
import { dict } from "./i18n"
import { AdminCharts, type MPoint } from "./admin-charts"
import { AdminShell, PageHead } from "./admin-shell"
import { Metric, Panel } from "./admin-ui"

export const dynamic = "force-dynamic"

const ACT_ICONS: Record<string, string> = {
  applications: "M4 4h12l4 4v12H4zM14 4v5h5",
  reports: "M4 21V4h12l-2 4 2 4H6",
  payouts: "M3 6h18v12H3zM3 10h18M7 15h4",
}

function ActIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ACT_ICONS[name]} />
    </svg>
  )
}

export default async function AdminOverviewPage() {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") redirect("/admin/login")

  // MFA afdwingen (aal2 mogelijk maar niet bevestigd) of banner tonen.
  const authClient = await createClient()
  const { data: aal } =
    await authClient.auth.mfa.getAuthenticatorAssuranceLevel()
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    redirect("/admin/mfa")
  }
  const mfaNotSetUp = aal?.nextLevel !== "aal2"

  const { locale } = await getI18n()
  const d = dict[locale]

  const admin = createAdminClient()
  const monthStart = startOfMonthISO()
  const [uRes, aCntRes, bRes, appRes, repRes, payRes] = await Promise.all([
    admin.from("profiles").select("id, role, created_at"),
    admin.from("artists").select("id", { count: "exact", head: true }),
    admin.from("bookings").select("total, service_fee, created_at"),
    admin
      .from("dj_applications")
      .select("user_id", { count: "exact", head: true })
      .eq("status", "pending"),
    admin
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "open"),
    admin
      .from("payouts")
      .select("id", { count: "exact", head: true })
      .eq("status", "scheduled"),
  ])

  const users = uRes.data ?? []
  const artistCount = aCntRes.count ?? 0
  const bookings = bRes.data ?? []
  const openApplications = appRes.count ?? 0
  const openReports = repRes.count ?? 0
  const openPayouts = payRes.count ?? 0

  const omzet = bookings.reduce((s, b) => s + (b.total ?? 0), 0)
  const fee = bookings.reduce((s, b) => s + (b.service_fee ?? 0), 0)
  const monthBookings = bookings.filter(
    (b) => (b.created_at ?? "") >= monthStart,
  ).length

  // Tijdreeksen voor de grafieken (per jaar, per maand, UTC via ISO-string).
  const yearMap = new Map<number, MPoint[]>()
  const ensureYear = (y: number) => {
    let arr = yearMap.get(y)
    if (!arr) {
      arr = Array.from({ length: 12 }, () => ({
        bookings: 0,
        revenue: 0,
        users: 0,
        djs: 0,
      }))
      yearMap.set(y, arr)
    }
    return arr
  }
  for (const b of bookings) {
    if (!b.created_at) continue
    const y = Number(b.created_at.slice(0, 4))
    const mi = Number(b.created_at.slice(5, 7)) - 1
    if (!Number.isFinite(y) || mi < 0 || mi > 11) continue
    const pt = ensureYear(y)[mi]
    pt.bookings++
    pt.revenue += b.total ?? 0
  }
  for (const u of users) {
    if (!u.created_at) continue
    const y = Number(u.created_at.slice(0, 4))
    const mi = Number(u.created_at.slice(5, 7)) - 1
    if (!Number.isFinite(y) || mi < 0 || mi > 11) continue
    const pt = ensureYear(y)[mi]
    pt.users++
    if (u.role === "artist" || u.role === "both") pt.djs++
  }
  const chartData = [...yearMap.keys()]
    .sort((a, b) => a - b)
    .map((y) => ({ year: y, months: yearMap.get(y)! }))

  const actions = [
    {
      href: "/admin/aanvragen",
      icon: "applications" as const,
      count: openApplications,
      title: d.actionApplications,
      cta: d.actionHandle,
    },
    {
      href: "/admin/meldingen",
      icon: "reports" as const,
      count: openReports,
      title: d.actionReports,
      cta: d.actionView,
    },
    {
      href: "/admin/uitbetalingen",
      icon: "payouts" as const,
      count: openPayouts,
      title: d.actionPayouts,
      cta: d.actionPay,
    },
  ]

  return (
    <AdminShell>
      <PageHead title={d.overviewTitle} subtitle={d.overviewSub} />

      {mfaNotSetUp && (
        <Link
          href="/admin/mfa"
          className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-brand/40 bg-brand/5 px-4 py-3 text-sm transition hover:border-brand/60"
        >
          <span>{d.mfaBanner}</span>
          <span className="flex-none rounded-full bg-brand px-3 py-1 text-xs font-medium text-black">
            {d.mfaEnrollTitle}
          </span>
        </Link>
      )}

      {/* Vraagt actie */}
      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
        {d.needsAction}
      </p>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {actions.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            style={{
              backgroundImage:
                "radial-gradient(120% 90% at 100% 0%, rgba(255,106,0,.10), transparent 60%)",
            }}
            className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-[18px] transition hover:-translate-y-0.5 hover:border-brand/60"
          >
            <span className="mb-3.5 flex h-9 w-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <ActIcon name={a.icon} />
            </span>
            <span className="block font-display text-[34px] font-extrabold leading-none tracking-tight">
              {a.count}
            </span>
            <span className="mt-1.5 block text-sm text-muted">{a.title}</span>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand">
              {a.cta} →
            </span>
          </Link>
        ))}
      </div>

      {/* KPI's */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Metric label={d.metricUsers} value={String(users.length)} />
        <Metric label={d.metricDjs} value={String(artistCount)} />
        <Metric label={d.metricBookings} value={String(bookings.length)} />
        <Metric label={d.metricMonth} value={String(monthBookings)} />
        <Metric label={d.metricRevenue} value={formatEuro(omzet)} />
        <Metric label={d.metricFee} value={formatEuro(fee)} />
      </div>

      {/* Rollen */}
      <Panel title={d.usersByRole} className="mt-4">
        <div className="flex flex-wrap gap-2 text-sm">
          {(["booker", "artist", "both", "admin"] as const).map((r) => (
            <span
              key={r}
              className="rounded-full bg-surface-2 px-3 py-1 text-muted"
            >
              {roleLabel(r, locale)}:{" "}
              <b className="text-foreground">
                {users.filter((u) => u.role === r).length}
              </b>
            </span>
          ))}
        </div>
      </Panel>

      {/* Grafieken */}
      <Panel title={d.chartsTitle} className="mt-4">
        <p className="-mt-1 mb-4 text-xs text-muted">{d.chartsIntro}</p>
        <AdminCharts
          data={chartData}
          locale={locale}
          t={{
            chartBookings: d.chartBookings,
            chartRevenue: d.chartRevenue,
            chartUsers: d.chartUsers,
            chartDjs: d.chartDjs,
            chartYearTotal: d.chartYearTotal,
            chartVsPrev: d.chartVsPrev,
            chartNoData: d.chartNoData,
            chartCompare: d.chartCompare,
            chartCompareNone: d.chartCompareNone,
          }}
        />
      </Panel>
    </AdminShell>
  )
}
