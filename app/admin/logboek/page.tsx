import { redirect } from "next/navigation"
import { getProfile } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { getI18n } from "@/lib/i18n"
import { dict } from "../i18n"
import { AdminShell, PageHead } from "../admin-shell"
import { Panel, Table } from "../admin-ui"

export const dynamic = "force-dynamic"

export default async function AdminLogPage() {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") redirect("/admin/login")

  const { locale } = await getI18n()
  const d = dict[locale]
  const dateLocale = locale === "nl" ? "nl-NL" : "en-GB"

  const admin = createAdminClient()
  const [logRes, flagRes] = await Promise.all([
    admin
      .from("audit_log")
      .select("id, action, actor_id, target_type, target_id, created_at")
      .order("created_at", { ascending: false })
      .limit(50),
    admin
      .from("chat_flags")
      .select("id, reason, created_at")
      .order("created_at", { ascending: false })
      .limit(30),
  ])
  const logs = logRes.data ?? []
  const flags = flagRes.data ?? []

  return (
    <AdminShell>
      <PageHead title={d.nav.log} subtitle={d.logSubtitle} />

      <Panel title={d.auditLog}>
        <Table
          head={[d.colAction, d.colTarget, d.colActor, d.colWhen]}
          rows={logs.map((l) => [
            l.action,
            [l.target_type, l.target_id].filter(Boolean).join(" · ") || "-",
            l.actor_id ? `${l.actor_id.slice(0, 8)}…` : d.system,
            l.created_at
              ? new Date(l.created_at).toLocaleString(dateLocale)
              : "-",
          ])}
          empty={d.emptyAudit}
        />
      </Panel>

      <Panel title={d.recentFlags} className="mt-4">
        <Table
          head={[d.colReason, d.colWhen]}
          rows={flags.map((f) => [
            f.reason ?? "-",
            f.created_at ? new Date(f.created_at).toLocaleString(dateLocale) : "-",
          ])}
          empty={d.emptyFlags}
        />
      </Panel>
    </AdminShell>
  )
}
