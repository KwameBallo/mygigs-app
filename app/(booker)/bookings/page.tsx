import Link from "next/link"
import { Fragment } from "react"
import { redirect } from "next/navigation"
import { formatEuro } from "@/lib/utils/pricing"
import { createClient } from "@/lib/supabase/server"
import { getI18n } from "@/lib/i18n"
import { cancelBooking, confirmDjAttendance } from "./actions"
import { openBookingChat } from "@/lib/actions/chat"

type MyBookings = Awaited<ReturnType<typeof getI18n>>["t"]["myBookings"]

// De vier stappen in de reis van een boeking, en per status welke stap "gedaan",
// "nu" of "komt nog" is. Zo leest de boeker in één oogopslag waar het staat.
function stepStates(status: string): ("done" | "now" | "future")[] {
  switch (status) {
    case "accepted":
      return ["done", "done", "now", "future"]
    case "paid":
      return ["done", "done", "done", "now"]
    case "completed":
      return ["done", "done", "done", "done"]
    default: // pending (aangevraagd)
      return ["now", "future", "future", "future"]
  }
}

type Countdown = {
  label: string
  unit?: string
  tone: "soon" | "normal" | "done" | "cancelled"
}

function countdown(
  status: string,
  eventDate: string,
  todayISO: string,
  m: MyBookings,
): Countdown {
  if (status === "cancelled") return { label: m.cdCancelled, tone: "cancelled" }
  if (status === "completed") return { label: m.cdDone, tone: "done" }
  const ev = new Date(eventDate)
  ev.setHours(0, 0, 0, 0)
  const now = new Date(todayISO)
  now.setHours(0, 0, 0, 0)
  const days = Math.round((ev.getTime() - now.getTime()) / 86400000)
  if (days < 0) return { label: m.cdPast, tone: "normal" }
  if (days === 0) return { label: m.cdToday, tone: "soon" }
  if (days === 1) return { label: m.cdTomorrow, tone: "soon" }
  return { label: String(days), unit: m.cdDaysUnit, tone: days <= 7 ? "soon" : "normal" }
}

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{
    shortlist?: string
    created?: string
    paid?: string
    reviewed?: string
    filter?: string
  }>
}) {
  const { shortlist, paid, reviewed, filter } = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login?next=/bookings")

  const { data: bookings } = await supabase
    .from("bookings")
    .select(
      "*, artists(stage_name, avatar_url, genres!artists_genre_id_fkey(name))",
    )
    .eq("booker_id", user.id)
    .order("event_date", { ascending: false })

  const all = bookings ?? []
  const { locale, t } = await getI18n()
  const m = t.myBookings
  const dateLocale = locale === "nl" ? "nl-NL" : "en-GB"
  const stepLabels = [m.stepRequested, m.stepConfirmed, m.stepPaid, m.stepPerform]

  // Verkoopfactuur (DJ -> klant) per betaalde boeking.
  const paidIds = all
    .filter((b) => b.status === "paid" || b.status === "completed")
    .map((b) => b.id)
  const invoiceByBooking = new Map<string, string>()
  if (paidIds.length > 0) {
    const { data: invs } = await supabase
      .from("invoices")
      .select("id, booking_id")
      .eq("kind", "dj_sale")
      .in("booking_id", paidIds)
    for (const i of invs ?? [])
      if (i.booking_id) invoiceByBooking.set(i.booking_id, i.id)
  }

  // In-app review-prompt: welke afgeronde boekingen mag de boeker nog reviewen?
  const today = new Date().toISOString().slice(0, 10)
  const reviewableIds = all
    .filter(
      (b) =>
        b.status === "completed" ||
        (b.status === "paid" && b.event_date < today),
    )
    .map((b) => b.id)
  const reviewedSet = new Set<string>()
  if (reviewableIds.length > 0) {
    const { data: revs } = await supabase
      .from("reviews")
      .select("booking_id")
      .eq("booker_id", user.id)
      .in("booking_id", reviewableIds)
    for (const r of revs ?? [])
      if (r.booking_id) reviewedSet.add(r.booking_id)
  }
  const pendingReviews = reviewableIds.filter((id) => !reviewedSet.has(id)).length

  // Segmenten: Alles / Actief (loopt nog) / Afgerond (klaar of geannuleerd).
  const activeStatuses = ["pending", "accepted", "paid"]
  const seg = filter === "actief" ? "actief" : filter === "afgerond" ? "afgerond" : "alles"
  const list = all.filter((b) => {
    if (seg === "actief")
      return activeStatuses.includes(b.status) && !(b.status === "paid" && b.event_date < today)
    if (seg === "afgerond")
      return (
        b.status === "completed" ||
        b.status === "cancelled" ||
        (b.status === "paid" && b.event_date < today)
      )
    return true
  })

  const segs: { key: string; label: string; href: string }[] = [
    { key: "alles", label: m.segAll, href: "/bookings" },
    { key: "actief", label: m.segActive, href: "/bookings?filter=actief" },
    { key: "afgerond", label: m.segDone, href: "/bookings?filter=afgerond" },
  ]

  return (
    <main className="relative mx-auto w-full max-w-2xl flex-1 overflow-hidden px-4 py-10 sm:px-6">
      <div className="brand-glow pointer-events-none absolute inset-x-0 top-0 h-[260px]" />
      <div className="relative z-10">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {m.title}
        </h1>
        <p className="mt-2.5 text-sm text-muted">{m.subtitle}</p>

        <div className="mt-5 inline-flex gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1.5 text-sm font-semibold">
          {segs.map((s) => (
            <Link
              key={s.key}
              href={s.href}
              className={`rounded-full px-4 py-2 transition ${
                seg === s.key ? "auth-tab-on text-black" : "text-muted hover:text-foreground"
              }`}
            >
              {s.label}
            </Link>
          ))}
        </div>

        {shortlist === "1" && (
          <div className="mt-6 rounded-2xl border border-brand/40 bg-brand/10 p-4 text-sm text-brand">
            {m.shortlistBanner}
          </div>
        )}
        {paid === "1" && (
          <div className="mt-6 rounded-2xl border border-green-500/40 bg-green-500/10 p-4 text-sm text-green-300">
            {m.paidBanner}
          </div>
        )}
        {reviewed === "1" && (
          <div className="mt-6 rounded-2xl border border-brand/40 bg-brand/10 p-4 text-sm text-brand">
            {m.reviewThanks}
          </div>
        )}
        {pendingReviews > 0 && (
          <div className="mt-6 rounded-2xl border border-brand/40 bg-brand/10 p-4 text-sm text-brand">
            ⭐ {m.reviewBanner.replace("{n}", String(pendingReviews))}
          </div>
        )}

        {list.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-border bg-surface p-12 text-center">
            <p className="text-lg font-medium">{m.emptyTitle}</p>
            <p className="mt-2 text-sm text-muted">{m.emptyBody}</p>
            <Link
              href="/discover"
              className="auth-cta mt-6 inline-block rounded-full px-6 py-2.5 font-semibold text-black transition hover:brightness-105"
            >
              {m.emptyCta}
            </Link>
          </div>
        ) : (
          <div className="mt-7 flex flex-col gap-4">
            {list.map((b) => {
              const artist = b.artists as {
                stage_name: string
                avatar_url: string | null
                genres: { name: string } | { name: string }[] | null
              } | null
              const genre = Array.isArray(artist?.genres)
                ? artist?.genres[0]?.name
                : artist?.genres?.name
              const name = artist?.stage_name ?? "DJ"
              const initials = name
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()
              const cd = countdown(b.status, b.event_date, today, m)
              const states = stepStates(b.status)
              const isCancelled = b.status === "cancelled"
              const isDone = b.status === "completed"
              const isActive = cd.tone === "soon" && !isDone && !isCancelled
              const needsReview =
                (b.status === "completed" ||
                  (b.status === "paid" && b.event_date < today)) &&
                !reviewedSet.has(b.id)
              const enroute = b.enroute_at && !b.checkin_at
              const dateLabel = new Date(b.event_date).toLocaleDateString(dateLocale, {
                weekday: "short",
                day: "numeric",
                month: "short",
              })
              const timeLabel = b.start_time ? String(b.start_time).slice(0, 5) : null
              const meta = [
                b.venue_name,
                b.city,
                timeLabel,
              ]
                .filter(Boolean)
                .join(" · ")

              return (
                <div
                  key={b.id}
                  className={`relative overflow-hidden rounded-[26px] border ${
                    isActive
                      ? "border-brand/40 shadow-[0_26px_54px_-26px_rgba(255,106,0,0.3)]"
                      : "border-white/10 shadow-[0_26px_54px_-30px_rgba(0,0,0,0.95)]"
                  } ${isDone || isCancelled ? "opacity-80" : ""}`}
                >
                  {/* Sfeer-achtergrond: de DJ-foto, verzacht. */}
                  <div className="absolute inset-0">
                    {artist?.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={artist.avatar_url}
                        alt=""
                        className="booking-photo h-full w-full object-cover"
                      />
                    ) : (
                      <div className="profile-cover h-full w-full opacity-60" />
                    )}
                  </div>
                  <div className="booking-scrim absolute inset-0" />

                  <div className="relative z-10 p-4 sm:p-5">
                    {/* Datum/afteller-balk */}
                    <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                        {dateLabel}
                      </span>
                      <span
                        className={`flex items-baseline gap-1.5 font-display text-lg font-extrabold tracking-tight ${
                          cd.tone === "soon"
                            ? "text-brand [text-shadow:0_0_18px_rgba(255,106,0,0.5)]"
                            : cd.tone === "done"
                              ? "text-green-400"
                              : cd.tone === "cancelled"
                                ? "text-muted"
                                : "text-foreground"
                        }`}
                      >
                        {cd.tone === "done" && <span aria-hidden>✓</span>}
                        <span>{cd.label}</span>
                        {cd.unit && (
                          <span className="text-[11px] font-semibold text-muted">
                            {cd.unit}
                          </span>
                        )}
                      </span>
                    </div>

                    {/* DJ + genre/type */}
                    <div className="mt-3.5 flex items-center gap-3">
                      <div className="h-14 w-14 flex-none overflow-hidden rounded-2xl border border-white/15 bg-surface-2">
                        {artist?.avatar_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={artist.avatar_url}
                            alt={name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-base font-semibold text-muted">
                            {initials}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-lg font-bold tracking-tight">
                          {name}
                        </h3>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {genre && (
                            <span className="rounded-full bg-brand/20 px-2.5 py-0.5 text-[11px] font-semibold text-brand-strong">
                              {genre}
                            </span>
                          )}
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-foreground/80 backdrop-blur-sm">
                            {b.booking_type === "zakelijk" ? m.business : m.private}
                          </span>
                        </div>
                      </div>
                    </div>

                    {meta && (
                      <p className="mt-3 flex items-center gap-2 text-[13px] text-foreground/80">
                        <span className="text-[11px] text-brand">◉</span>
                        {meta}
                      </p>
                    )}

                    {/* Stappenbalk (niet bij geannuleerd) */}
                    {!isCancelled && (
                      <div className="mt-3.5 flex items-start rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-3">
                        {stepLabels.map((label, i) => (
                          <Fragment key={label}>
                            <div className="flex w-[52px] flex-none flex-col items-center gap-1.5">
                              <span
                                className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${
                                  states[i] === "done"
                                    ? "bg-brand font-bold text-black"
                                    : states[i] === "now"
                                      ? "bk-node-now border-2 border-brand text-brand shadow-[0_0_0_4px_rgba(255,106,0,0.18)]"
                                      : "border-2 border-border bg-surface-2 text-muted"
                                }`}
                              >
                                {states[i] === "done" ? "✓" : i + 1}
                              </span>
                              <span
                                className={`text-center text-[9px] leading-tight ${
                                  states[i] === "future" ? "text-muted" : "text-foreground"
                                }`}
                              >
                                {label}
                              </span>
                            </div>
                            {i < stepLabels.length - 1 && (
                              <div
                                className={`mt-3 h-0.5 flex-1 rounded-full ${
                                  states[i] === "done" ? "bg-brand" : "bg-border"
                                }`}
                              />
                            )}
                          </Fragment>
                        ))}
                      </div>
                    )}

                    {/* Live strook: DJ onderweg / op locatie */}
                    {b.status === "paid" && enroute && (
                      <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-brand/30 bg-brand/10 px-3 py-2.5 text-sm">
                        <span className="bk-live-dot h-2.5 w-2.5 flex-none rounded-full bg-brand" />
                        <span className="font-semibold">
                          {b.eta
                            ? m.djEnroute.replace(
                                "{eta}",
                                new Date(b.eta).toLocaleTimeString(dateLocale, {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }),
                              )
                            : m.djEnrouteNoEta}
                        </span>
                      </div>
                    )}
                    {b.checkin_verified && (
                      <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-green-500/30 bg-green-500/10 px-3 py-2.5 text-sm text-green-300">
                        <span className="h-2.5 w-2.5 flex-none rounded-full bg-green-400" />
                        <span className="font-semibold">{m.djOnSite}</span>
                      </div>
                    )}

                    {/* Onderrand: prijs + acties */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="font-display text-xl font-extrabold tracking-tight text-brand">
                        {formatEuro(b.total)}
                      </span>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {(b.status === "accepted" || b.status === "paid") && (
                          <form action={openBookingChat}>
                            <input type="hidden" name="booking_id" value={b.id} />
                            <button
                              type="submit"
                              className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-foreground backdrop-blur-sm transition hover:border-brand/50"
                            >
                              {m.chat}
                            </button>
                          </form>
                        )}
                        {b.booking_type === "zakelijk" && (
                          <Link
                            href={`/bookings/${b.id}/invoice`}
                            className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs text-muted backdrop-blur-sm transition hover:text-foreground"
                          >
                            {m.invoice}
                          </Link>
                        )}
                        {invoiceByBooking.get(b.id) && (
                          <Link
                            href={`/invoices/${invoiceByBooking.get(b.id)}`}
                            className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs text-muted backdrop-blur-sm transition hover:text-foreground"
                          >
                            {m.djInvoice}
                          </Link>
                        )}
                        {(b.status === "paid" || b.status === "completed") &&
                          (b.booker_confirmed_at ? (
                            <span className="rounded-full border border-green-500/40 bg-green-500/10 px-3.5 py-1.5 text-xs font-medium text-green-300">
                              {m.attendanceConfirmed}
                            </span>
                          ) : (
                            <form action={confirmDjAttendance}>
                              <input type="hidden" name="booking_id" value={b.id} />
                              <button
                                type="submit"
                                className="rounded-full border border-brand/50 px-3.5 py-1.5 text-xs font-medium text-brand transition hover:bg-brand/10"
                              >
                                {m.confirmAttendanceCta}
                              </button>
                            </form>
                          ))}
                        {(b.status === "pending" || b.status === "accepted") && (
                          <form action={cancelBooking}>
                            <input type="hidden" name="booking_id" value={b.id} />
                            <button
                              type="submit"
                              className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs text-muted backdrop-blur-sm transition hover:border-red-400/50 hover:text-red-400"
                            >
                              {m.cancel}
                            </button>
                          </form>
                        )}
                        {needsReview && (
                          <Link
                            href={`/bookings/${b.id}/review`}
                            className="auth-cta rounded-full px-4 py-1.5 text-xs font-semibold text-black transition hover:brightness-105"
                          >
                            ⭐ {m.reviewCta}
                          </Link>
                        )}
                        {b.status === "accepted" && (
                          <Link
                            href={`/bookings/${b.id}/pay`}
                            className="auth-cta rounded-full px-4 py-1.5 text-xs font-semibold text-black transition hover:brightness-105"
                          >
                            {m.pay}
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
