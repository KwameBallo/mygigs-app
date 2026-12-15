import Link from "next/link"
import { redirect } from "next/navigation"
import { formatEuro } from "@/lib/utils/pricing"
import { createClient } from "@/lib/supabase/server"
import { getI18n } from "@/lib/i18n"
import { dict } from "./i18n"
import { CountUpEuro } from "./count-up"

export default async function EarningsPage() {
  const { locale } = await getI18n()
  const d = dict[locale]
  const dateLocale = locale === "nl" ? "nl-NL" : "en-GB"

  const PAYOUT_LABEL: Record<string, string> = {
    scheduled: d.statusScheduled,
    paid: d.statusPaid,
    failed: d.statusFailed,
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login?next=/earnings")

  const { data: artist } = await supabase
    .from("artists")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (!artist) {
    return (
      <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          {d.title}
        </h1>
        <p className="mt-3 text-muted">{d.noProfile}</p>
        <Link
          href="/profile"
          className="auth-cta mt-6 inline-block rounded-full px-6 py-2.5 font-semibold text-black"
        >
          {d.toProfile}
        </Link>
      </main>
    )
  }

  const [{ data: payouts }, { data: invoices }] = await Promise.all([
    supabase
      .from("payouts")
      .select("id, amount, status, created_at")
      .eq("artist_id", artist.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("invoices")
      .select("id, kind, number, gross, issued_at")
      .eq("artist_id", artist.id)
      .order("issued_at", { ascending: false }),
  ])

  const list = payouts ?? []
  const invoiceList = invoices ?? []
  const paid = list
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0)
  const scheduled = list
    .filter((p) => p.status === "scheduled")
    .reduce((s, p) => s + p.amount, 0)

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <h1 className="font-display text-[28px] font-extrabold tracking-tight sm:text-3xl">
        {d.title}
      </h1>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="relative overflow-hidden rounded-[26px] border border-brand/30 bg-surface/80 p-5 shadow-[0_22px_48px_-26px_rgba(255,106,0,0.35)] backdrop-blur-xl">
          <div className="profile-cover pointer-events-none absolute inset-0 opacity-20" />
          <div className="relative">
            <p className="text-sm text-muted">{d.paidOut}</p>
            <CountUpEuro
              value={paid}
              className="mt-1.5 block font-display text-3xl font-extrabold tracking-tight text-brand"
            />
          </div>
        </div>
        <div className="rounded-[26px] border border-white/10 bg-surface/80 p-5 shadow-2xl backdrop-blur-xl">
          <p className="text-sm text-muted">{d.onTheWay}</p>
          <p className="mt-1.5 font-display text-3xl font-extrabold tracking-tight">
            {formatEuro(scheduled)}
          </p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-xl font-extrabold tracking-tight">
          {d.payouts}
        </h2>
        {list.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
            {d.emptyPayouts}
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {list.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-4 rounded-[22px] border border-white/10 bg-surface p-4 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.9)]"
              >
                <div>
                  <p className="font-display text-base font-extrabold tracking-tight">
                    {formatEuro(p.amount)}
                  </p>
                  <p className="text-xs text-muted">
                    {new Date(p.created_at).toLocaleDateString(dateLocale, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">
                  {PAYOUT_LABEL[p.status] ?? p.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-extrabold tracking-tight">
          {d.invoicesTitle}
        </h2>
        {invoiceList.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-dashed border-border bg-surface p-10 text-center text-sm text-muted">
            {d.emptyInvoices}
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {invoiceList.map((inv) => (
              <Link
                key={inv.id}
                href={`/invoices/${inv.id}`}
                className="flex items-center justify-between gap-4 rounded-[22px] border border-white/10 bg-surface p-4 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.9)] transition hover:border-brand/40"
              >
                <div>
                  <p className="font-semibold">
                    {inv.kind === "dj_sale" ? d.invoiceSale : d.invoiceCommission}
                  </p>
                  <p className="text-xs text-muted">
                    {inv.number} ·{" "}
                    {new Date(inv.issued_at).toLocaleDateString(dateLocale, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span className="font-display text-sm font-extrabold tracking-tight text-brand">
                  {formatEuro(inv.gross)} →
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
