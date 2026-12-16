import { redirect } from "next/navigation"
import { getProfile } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { formatEuro } from "@/lib/utils/pricing"
import { getI18n } from "@/lib/i18n"
import { dict } from "../i18n"
import { AdminShell, PageHead } from "../admin-shell"
import { Panel, Table, NameCell, Pill } from "../admin-ui"

export const dynamic = "force-dynamic"

export default async function AdminDjsPage() {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") redirect("/admin/login")

  const { locale } = await getI18n()
  const d = dict[locale]

  const admin = createAdminClient()
  const { data: artists } = await admin
    .from("artists")
    .select(
      "id, stage_name, avatar_url, home_city, rating, reviews_count, base_gage, verified",
    )
    .order("rating", { ascending: false })
  const list = artists ?? []

  const rating1 = (n: number) =>
    n.toLocaleString(locale === "nl" ? "nl-NL" : "en-GB", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })

  return (
    <AdminShell>
      <PageHead title={d.nav.djs} subtitle={d.djsSubtitle} />
      <Panel title={d.nResults.replace("{n}", String(list.length))}>
        <Table
          head={[d.colDj, d.colCity, d.colRating, d.colGage, d.colVerified]}
          rows={list.map((a) => [
            <NameCell key={a.id} name={a.stage_name} src={a.avatar_url} />,
            a.home_city ?? "-",
            `${rating1(a.rating ?? 0)} ★ (${a.reviews_count ?? 0})`,
            formatEuro(a.base_gage ?? 0),
            a.verified ? <Pill tone="ok">{d.yes}</Pill> : <span className="text-muted">-</span>,
          ])}
          empty={d.emptyDjs}
        />
      </Panel>
    </AdminShell>
  )
}
