import { redirect } from "next/navigation"
import Link from "next/link"
import { getProfile } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { formatEuro } from "@/lib/utils/pricing"
import { getI18n } from "@/lib/i18n"
import { Logo } from "@/components/logo"
import { markeerUitbetaald } from "./actions"

export const dynamic = "force-dynamic"

// Tijdelijke geldloper met de hand: zolang Mollie Delayed Routing nog niet aan
// staat, komt het geld binnen op de MyGigs-rekening en betaalt de admin de DJ
// handmatig uit. Deze pagina toont wat openstaat en legt vast wat betaald is.
export default async function AdminPayoutsPage({
  searchParams,
}: {
  searchParams: Promise<{ done?: string }>
}) {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") redirect("/admin/login")

  const { done } = await searchParams
  const { locale } = await getI18n()
  const nl = locale === "nl"
  const dateLocale = nl ? "nl-NL" : "en-GB"
  const admin = createAdminClient()

  const { data: payouts } = await admin
    .from("payouts")
    .select("id, artist_id, booking_id, amount, status, created_at")
    .eq("status", "scheduled")
    .order("created_at", { ascending: true })

  const rows = payouts ?? []
  const artistIds = [...new Set(rows.map((p) => p.artist_id))]
  const bookingIds = [...new Set(rows.map((p) => p.booking_id).filter(Boolean))] as string[]

  const [aRes, blRes, bRes] = await Promise.all([
    artistIds.length
      ? admin.from("artists").select("id, stage_name").in("id", artistIds)
      : Promise.resolve({ data: [] as { id: string; stage_name: string }[] }),
    artistIds.length
      ? admin
          .from("artist_billing")
          .select("artist_id, payout_iban, payout_holder")
          .in("artist_id", artistIds)
      : Promise.resolve({
          data: [] as {
            artist_id: string
            payout_iban: string | null
            payout_holder: string | null
          }[],
        }),
    bookingIds.length
      ? admin
          .from("bookings")
          .select("id, event_date, city, venue_name, booker_confirmed_at")
          .in("id", bookingIds)
      : Promise.resolve({
          data: [] as {
            id: string
            event_date: string
            city: string | null
            venue_name: string | null
            booker_confirmed_at: string | null
          }[],
        }),
  ])

  const artists = aRes.data ?? []
  const billings = blRes.data ?? []
  const bookings = bRes.data ?? []

  const artistName = (id: string) =>
    artists.find((a) => a.id === id)?.stage_name ?? "-"
  const billingOf = (id: string) => billings.find((b) => b.artist_id === id)
  const bookingOf = (id: string | null) =>
    id ? bookings.find((b) => b.id === id) : undefined

  const todayStr = new Date().toISOString().slice(0, 10)
  const graceDate = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10)

  const totaalOpenstaand = rows.reduce((s, p) => s + Number(p.amount ?? 0), 0)

  const t = {
    title: nl ? "Uitbetalingen" : "Payouts",
    subtitle: nl
      ? "Handmatig uitbetalen zolang Mollie Delayed Routing nog niet live staat. Maak het bedrag over naar het IBAN en markeer de uitbetaling."
      : "Manual payouts while Mollie Delayed Routing is not live yet. Transfer the amount to the IBAN and mark it paid.",
    back: nl ? "Terug naar dashboard" : "Back to dashboard",
    open: nl ? "Openstaand" : "Outstanding",
    count: nl ? "aantal" : "count",
    dj: "DJ",
    gig: nl ? "Optreden" : "Gig",
    amount: nl ? "Bedrag" : "Amount",
    iban: "IBAN",
    status: nl ? "Status" : "Status",
    action: nl ? "Actie" : "Action",
    ready: nl ? "Klaar om uit te betalen" : "Ready to pay",
    waiting: nl ? "Wacht op bevestiging" : "Awaiting confirmation",
    noIban: nl ? "Geen IBAN ingevuld" : "No IBAN on file",
    markPaid: nl ? "Markeer uitbetaald" : "Mark as paid",
    empty: nl ? "Niets openstaand. Alles is uitbetaald." : "Nothing outstanding. All paid out.",
    doneOk: nl ? "Uitbetaling gemarkeerd als betaald." : "Payout marked as paid.",
    doneAlready: nl ? "Deze uitbetaling was al verwerkt." : "This payout was already processed.",
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-3 safe-top">
        <div className="flex items-center gap-2">
          <Logo />
          <span className="rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
            {t.title}
          </span>
        </div>
        <Link
          href="/admin"
          className="rounded-full border border-border px-3 py-1.5 text-sm transition hover:border-brand/50"
        >
          {t.back}
        </Link>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight">{t.title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{t.subtitle}</p>

        {done === "ok" && (
          <div className="mt-4 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-300">
            {t.doneOk}
          </div>
        )}
        {done === "already" && (
          <div className="mt-4 rounded-xl border border-yellow-500/40 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-300">
            {t.doneAlready}
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:max-w-md">
          <div className="rounded-xl bg-surface-2 p-3">
            <p className="text-xs text-muted">{t.open}</p>
            <p className="mt-1 text-xl font-semibold">{formatEuro(totaalOpenstaand)}</p>
          </div>
          <div className="rounded-xl bg-surface-2 p-3">
            <p className="text-xs text-muted">{t.count}</p>
            <p className="mt-1 text-xl font-semibold">{rows.length}</p>
          </div>
        </div>

        <section className="mt-5 rounded-2xl border border-border bg-surface p-4">
          {rows.length === 0 ? (
            <p className="text-sm text-muted">{t.empty}</p>
          ) : (
            <div className="flex flex-col divide-y divide-border">
              {rows.map((p) => {
                const bk = bookingOf(p.booking_id)
                const bl = billingOf(p.artist_id)
                const eligible =
                  !!bk &&
                  bk.event_date <= todayStr &&
                  (!!bk.booker_confirmed_at || bk.event_date <= graceDate)
                const gig = bk
                  ? [
                      bk.city ?? bk.venue_name ?? "-",
                      new Date(bk.event_date).toLocaleDateString(dateLocale, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }),
                    ].join(" · ")
                  : "-"
                return (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center gap-3 py-3 first:pt-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {artistName(p.artist_id)}
                      </p>
                      <p className="truncate text-xs text-muted">{gig}</p>
                    </div>

                    <div className="min-w-0 flex-1">
                      {bl?.payout_iban ? (
                        <>
                          <p className="truncate font-mono text-sm">{bl.payout_iban}</p>
                          {bl.payout_holder && (
                            <p className="truncate text-xs text-muted">
                              {bl.payout_holder}
                            </p>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-red-400">{t.noIban}</span>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-brand">
                        {formatEuro(Number(p.amount ?? 0))}
                      </p>
                      <span
                        className={`text-xs ${eligible ? "text-green-400" : "text-muted"}`}
                      >
                        {eligible ? t.ready : t.waiting}
                      </span>
                    </div>

                    <form action={markeerUitbetaald} className="flex-none">
                      <input type="hidden" name="payout_id" value={p.id} />
                      <button
                        type="submit"
                        disabled={!bl?.payout_iban}
                        className="rounded-full bg-brand px-4 py-2 text-xs font-medium text-black transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {t.markPaid}
                      </button>
                    </form>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
