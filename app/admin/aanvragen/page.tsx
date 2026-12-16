import { redirect } from "next/navigation"
import Link from "next/link"
import { getProfile } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { getI18n } from "@/lib/i18n"
import { dict } from "../i18n"
import { AdminShell, PageHead } from "../admin-shell"
import { Panel, Avatar } from "../admin-ui"
import { approveDjApplication, rejectDjApplication } from "../actions"

export const dynamic = "force-dynamic"

export default async function AdminApplicationsPage() {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") redirect("/admin/login")

  const { locale } = await getI18n()
  const d = dict[locale]
  const dateLocale = locale === "nl" ? "nl-NL" : "en-GB"

  const admin = createAdminClient()
  const { data: appsData } = await admin
    .from("dj_applications")
    .select("user_id, motivation, created_at")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
  const apps = appsData ?? []

  const ids = apps.map((a) => a.user_id)
  const nameById = new Map<string, string>()
  if (ids.length > 0) {
    const { data: profs } = await admin
      .from("profiles")
      .select("id, full_name, email")
      .in("id", ids)
    for (const p of profs ?? [])
      nameById.set(p.id, p.full_name ?? p.email ?? p.id.slice(0, 8))
  }
  const nameOf = (id: string) => nameById.get(id) ?? id.slice(0, 8)

  return (
    <AdminShell>
      <PageHead
        title={d.nav.applications}
        subtitle={d.applicationsSubtitle}
        action={
          <Link
            href="/admin/aanmeldingen"
            className="rounded-full border border-border px-4 py-2 text-sm font-medium transition hover:border-brand/50 hover:text-brand"
          >
            {d.leadsManage}
          </Link>
        }
      />

      <Panel title={`${d.djApplications} (${apps.length})`}>
        {apps.length === 0 ? (
          <p className="text-sm text-muted">{d.noPendingApps}</p>
        ) : (
          <div className="flex flex-col gap-2">
            {apps.map((app) => (
              <div
                key={app.user_id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={nameOf(app.user_id)} size={36} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{nameOf(app.user_id)}</p>
                    {app.motivation && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-muted">
                        {app.motivation}
                      </p>
                    )}
                    {app.created_at && (
                      <p className="mt-0.5 text-[11px] text-muted">
                        {new Date(app.created_at).toLocaleDateString(dateLocale)}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-none gap-2">
                  <form action={approveDjApplication}>
                    <input type="hidden" name="user_id" value={app.user_id} />
                    <button
                      type="submit"
                      className="rounded-full bg-brand px-3 py-1.5 text-xs font-medium text-black transition hover:bg-brand-strong"
                    >
                      {d.approve}
                    </button>
                  </form>
                  <form action={rejectDjApplication}>
                    <input type="hidden" name="user_id" value={app.user_id} />
                    <button
                      type="submit"
                      className="rounded-full border border-border px-3 py-1.5 text-xs text-muted transition hover:border-red-400/50 hover:text-red-400"
                    >
                      {d.reject}
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </AdminShell>
  )
}
