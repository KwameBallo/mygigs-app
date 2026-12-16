import { redirect } from "next/navigation"
import { getProfile } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { roleLabel } from "@/lib/roles"
import { getI18n } from "@/lib/i18n"
import { dict } from "../i18n"
import { AdminShell, PageHead } from "../admin-shell"
import { Panel, Table, NameCell } from "../admin-ui"
import { promoteToAdmin, revokeAdmin } from "../actions"

export const dynamic = "force-dynamic"

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ admin?: string }>
}) {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") redirect("/admin/login")

  const { admin: adminMsg } = await searchParams
  const { locale } = await getI18n()
  const d = dict[locale]

  const admin = createAdminClient()
  const { data: usersData } = await admin
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .order("created_at", { ascending: false })
  const users = usersData ?? []
  const admins = users.filter((u) => u.role === "admin")

  return (
    <AdminShell>
      <PageHead title={d.nav.users} subtitle={d.usersSubtitle} />

      {(adminMsg === "added" || adminMsg === "notfound") && (
        <div
          className={`mb-4 rounded-xl border px-4 py-3 text-sm ${
            adminMsg === "added"
              ? "border-green-500/40 bg-green-500/10 text-green-300"
              : "border-red-500/40 bg-red-500/10 text-red-300"
          }`}
        >
          {adminMsg === "added" ? d.adminAdded : d.adminNotFound}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Panel title={d.usersByRole}>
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

        <Panel title={`${d.adminsTitle} (${admins.length})`}>
          <form
            action={promoteToAdmin}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              name="email"
              type="email"
              required
              placeholder={d.addAdminLabel}
              className="input h-9 flex-1"
            />
            <button
              type="submit"
              className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-black transition hover:bg-brand-strong"
            >
              {d.addAdminBtn}
            </button>
          </form>
          <div className="mt-3 flex flex-col gap-2">
            {admins.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-2 p-3"
              >
                <NameCell
                  name={u.full_name ?? u.email ?? u.id.slice(0, 8)}
                  sub={u.email}
                />
                {u.id === profile.id ? (
                  <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
                    {d.you}
                  </span>
                ) : (
                  <form action={revokeAdmin}>
                    <input type="hidden" name="user_id" value={u.id} />
                    <button
                      type="submit"
                      className="rounded-full border border-border px-3 py-1 text-xs text-muted transition hover:border-red-400/50 hover:text-red-400"
                    >
                      {d.revoke}
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title={d.nResults.replace("{n}", String(users.length))} className="mt-4">
        <Table
          head={[d.colName, d.colEmail, d.colRole]}
          rows={users.map((u) => [
            <NameCell key={u.id} name={u.full_name ?? u.email ?? u.id.slice(0, 8)} />,
            u.email ?? "-",
            roleLabel(u.role, locale),
          ])}
          empty={d.emptyUsers}
        />
      </Panel>
    </AdminShell>
  )
}
