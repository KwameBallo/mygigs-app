import type { ReactNode } from "react"
import { createAdminClient } from "@/lib/supabase/admin"
import { getI18n } from "@/lib/i18n"
import { AdminNav } from "./admin-nav"
import { dict } from "./i18n"

// Beheerschil: haalt de telbadges op (wat actie vraagt) en zet de vaste
// navigatie om de inhoud heen. Elke beheerpagina doet zelf zijn eigen
// toegangscontrole en rendert zijn inhoud als children hierin.
export async function AdminShell({ children }: { children: ReactNode }) {
  const { locale } = await getI18n()
  const d = dict[locale]
  const admin = createAdminClient()

  const [appsRes, repRes, payRes] = await Promise.all([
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

  const counts = {
    applications: appsRes.count ?? 0,
    reports: repRes.count ?? 0,
    payouts: payRes.count ?? 0,
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <AdminNav
        counts={counts}
        t={{
          badge: d.badge,
          toApp: d.toApp,
          logout: d.logout,
          groupDaily: d.navGroupDaily,
          groupData: d.navGroupData,
          groupSystem: d.navGroupSystem,
          labels: d.nav,
        }}
      >
        {children}
      </AdminNav>
    </div>
  )
}

// Kop van een beheerpagina: titel + ondertitel, consistent over alle schermen.
export function PageHead({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
