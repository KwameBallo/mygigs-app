import Link from "next/link"
import { notFound } from "next/navigation"
import { Stars } from "@/components/stars"
import { BookForm } from "./book-form"
import { EquipmentPlanner, type MiniSupplier } from "./equipment-planner"
import { EquipmentSelectionProvider } from "./equipment-selection"
import { getArtist, getArtistReviews, getPublicShows, getDjPosts } from "@/lib/data/artists"
import { DjFeed } from "@/components/dj-feed"
import { ForYouComposer, type ShareableGig } from "@/app/(artist)/profile/for-you-composer"
import { DjTierBadge } from "@/components/dj-tier-badge"
import { getSuppliers, type Supplier } from "@/lib/data/suppliers"
import { createAdminClient } from "@/lib/supabase/admin"
import { getViewer } from "@/lib/auth"
import { formatFollowers } from "@/lib/utils/format"
import { getI18n } from "@/lib/i18n"
import { ReportBlock } from "@/components/report-block"
import { blocksByViewer } from "@/lib/blocks"
import { dict } from "./i18n"

type Dict = (typeof dict)["nl"]

function formatShowDate(date: string, months: string[]) {
  const d = new Date(date)
  return { day: d.getDate(), month: months[d.getMonth()] }
}

// Responstijd menselijk leesbaar: "binnen 30 min", "binnen 2 uur", "binnen 1 dag".
function formatResponse(minutes: number, d: Dict) {
  if (minutes < 60) return d.respWithinMin.replace("{n}", String(minutes))
  if (minutes < 60 * 24) {
    const h = Math.round(minutes / 60)
    return d.respWithinHours.replace("{n}", String(h))
  }
  const days = Math.round(minutes / (60 * 24))
  const tmpl = days === 1 ? d.respWithinDay : d.respWithinDays
  return tmpl.replace("{n}", String(days))
}

export default async function ArtistPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams
  const { locale, t } = await getI18n()
  const d = dict[locale]
  const [artist, reviews, shows, posts, viewer] = await Promise.all([
    getArtist(id),
    getArtistReviews(id),
    getPublicShows(id),
    getDjPosts(id),
    getViewer(),
  ])
  const { profile, emailConfirmed } = viewer

  if (!artist) notFound()

  // Beschikbare dagen van de DJ (agenda). Beperkt de datumkeuze in het formulier.
  const supabase = await createAdminClient()
  const todayStr = new Date().toISOString().slice(0, 10)
  const { data: availRows } = await supabase
    .from("artist_availability")
    .select("date, start_time, end_time")
    .eq("artist_id", artist.id)
    .eq("status", "available")
    .gte("date", todayStr)
    .order("date", { ascending: true })
  const availability = (availRows ?? []).map((r) => ({
    date: r.date,
    start: r.start_time ?? null,
    end: r.end_time ?? null,
  }))

  // Melden/blokkeren (UGC-moderatie). Alleen voor een ingelogde boeker die niet
  // de DJ zelf is.
  const { data: artistUserRow } = await supabase
    .from("artists")
    .select("user_id")
    .eq("id", artist.id)
    .maybeSingle()
  const artistUserId = artistUserRow?.user_id ?? null
  const canModerate = !!profile && !!artistUserId && profile.id !== artistUserId
  const blockedArtist =
    canModerate && artistUserId
      ? await blocksByViewer(profile!.id, artistUserId)
      : false

  // Bekijkt de DJ zijn eigen profiel? Dan tonen we de For You composer hier, zodat
  // hij direct vanaf zijn profiel kan posten (zoals op social media). Bezoekers
  // zien alleen de posts.
  const isOwner = !!profile && !!artistUserId && profile.id === artistUserId
  let ownerGigs: ShareableGig[] = []
  if (isOwner) {
    const { data: ownerBk } = await supabase
      .from("bookings")
      .select("id, city, event_date")
      .eq("artist_id", artist.id)
      .in("status", ["accepted", "paid", "completed"])
      .order("event_date", { ascending: false })
      .limit(20)
    ownerGigs = (ownerBk ?? []).map((b) => ({
      id: b.id,
      label: [b.city, b.event_date].filter(Boolean).join(" · "),
    }))
  }

  // Reeds bevestigde boekingen (alleen tijden, geen PII) per dag, zodat de boeker
  // ziet welke tijdvakken al bezet zijn en die niet dubbel boekt.
  const { data: djBookings } = await supabase
    .from("bookings")
    .select("event_date, start_time, end_time")
    .eq("artist_id", artist.id)
    .in("status", ["accepted", "paid", "completed"])
    .gte("event_date", todayStr)
  const bookedByDate: Record<string, { start: string; end: string }[]> = {}
  for (const bk of djBookings ?? []) {
    if (!bk.start_time || !bk.end_time) continue
    ;(bookedByDate[bk.event_date] ??= []).push({
      start: bk.start_time.slice(0, 5),
      end: bk.end_time.slice(0, 5),
    })
  }

  const errorMessage =
    error === "unavailable"
      ? d.errUnavailable
      : error === "address"
        ? d.errAddress
        : error === "time"
          ? d.errTime
          : error === "blocked"
            ? locale === "nl"
              ? "Je kunt deze DJ niet boeken omdat er een blokkade is."
              : "You cannot book this DJ because of a block."
            : null

  // Btw-status van de DJ (via service-role; artist_billing is owner-only). Bepaalt
  // of een zakelijke boeking btw krijgt, nodig voor de juiste prijsweergave.
  const { data: djBilling } = await createAdminClient()
    .from("artist_billing")
    .select("is_vat_registered")
    .eq("artist_id", artist.id)
    .maybeSingle()
  const djVatRegistered = djBilling?.is_vat_registered ?? false

  // Verhuur aanbieden zodra de DJ minstens één geluid- of licht-item mist.
  const SOUND_ITEMS = ["Microfoon", "Draaitafel", "Speakers", "Bass"]
  const items = artist.equipment_items ?? []
  const missingSound = SOUND_ITEMS.some((i) => !items.includes(i))
  const missingLight = !items.includes("Verlichting")
  const [soundSuppliers, lightSuppliers] = await Promise.all([
    missingSound ? getSuppliers({ category: "sound" }) : Promise.resolve<Supplier[]>([]),
    missingLight ? getSuppliers({ category: "light" }) : Promise.resolve<Supplier[]>([]),
  ])
  const toMini = (s: Supplier): MiniSupplier => ({
    id: s.id,
    name: s.name,
    city: s.city,
    day_rate: s.day_rate,
    image_url: s.image_url,
  })

  // Huurprijzen van de apparatuur die de DJ meeneemt (de consument kiest
  // hieruit; alleen het gekozene telt in de prijs).
  const equipmentPrices: Record<string, number> =
    (artist.equipment_prices as Record<string, number> | null) ?? {}

  const initials = artist.stage_name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  const links = [
    { label: "Instagram", url: artist.instagram_url },
    { label: "TikTok", url: artist.tiktok_url },
    { label: "Spotify", url: artist.spotify_url },
    { label: "SoundCloud", url: artist.soundcloud_url },
    { label: "Mixcloud", url: artist.mixcloud_url },
  ].filter((l) => l.url)

  // Portfolio van de DJ voor de Media-sectie (via service-role; openbaar bedoeld).
  const { data: mediaRows } = await createAdminClient()
    .from("artist_media")
    .select("id, url, kind")
    .eq("artist_id", artist.id)
    .order("created_at", { ascending: false })
    .limit(9)
  const media = mediaRows ?? []

  // "op MyGigs": hoe lang de DJ er al is, voor de vertrouwensbalk.
  const createdAt = (artist as { created_at?: string | null }).created_at
  const tenure = (() => {
    if (!createdAt) return d.tenureNew
    const months = Math.floor(
      (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24 * 30),
    )
    if (months >= 12) return d.tenureYears.replace("{n}", String(Math.floor(months / 12)))
    if (months >= 1) return d.tenureMonths.replace("{n}", String(months))
    return d.tenureNew
  })()

  const headline = [artist.genres?.name].filter(Boolean).join(" · ")

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-4 sm:px-6">
      <div className="flex items-center justify-between">
        <Link href="/discover" className="text-sm text-muted hover:text-foreground">
          {d.backToDiscover}
        </Link>
        {canModerate && (
          <ReportBlock
            locale={locale}
            targetType="artist"
            targetId={artist.id}
            reportedUserId={artistUserId}
            initialBlocked={blockedArtist}
          />
        )}
      </div>

      {errorMessage && (
        <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      <EquipmentSelectionProvider prices={equipmentPrices}>
        {/* Kop: cover + overlappende profielfoto, LinkedIn-stijl. */}
        <div className="mt-4 overflow-hidden rounded-3xl border border-border bg-surface">
          <div className="brand-glow h-28 w-full sm:h-36" />
          <div className="px-5 pb-5 sm:px-6 sm:pb-6">
            <div className="-mt-12 flex items-end justify-between sm:-mt-14">
              <div className="h-24 w-24 overflow-hidden rounded-3xl border-4 border-surface bg-surface-2 sm:h-28 sm:w-28">
                {artist.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={artist.avatar_url}
                    alt={artist.stage_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-muted">
                    {initials}
                  </div>
                )}
              </div>
              <a
                href="#boeken"
                className="mb-1 rounded-full bg-brand px-6 py-2.5 text-sm font-medium text-black transition hover:bg-brand-strong"
              >
                {d.bookCta}
              </a>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {artist.stage_name}
              </h1>
              {artist.verified && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-2.5 py-0.5 text-xs font-medium text-black">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                    <path d="m12 1 2.4 1.8 3 .1 1 2.8 2.4 1.7-.8 2.9.8 2.9-2.4 1.7-1 2.8-3 .1L12 23l-2.4-1.8-3-.1-1-2.8L3.2 16l.8-2.9-.8-2.9 2.4-1.7 1-2.8 3-.1L12 1Z" />
                    <path d="m8.5 12 2.3 2.3 4.7-4.7" fill="none" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {d.verified}
                </span>
              )}
              {artist.tier && (
                <DjTierBadge tier={artist.tier} label={t.djTier[artist.tier.key]} />
              )}
            </div>

            {headline && <p className="mt-1 text-sm">{headline}</p>}

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              {artist.home_city && <span>{artist.home_city}</span>}
              {artist.response_minutes != null && (
                <>
                  <span className="h-1 w-1 rounded-full bg-muted" />
                  <span>
                    {d.responds.replace("{r}", formatResponse(artist.response_minutes, d))}
                  </span>
                </>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {artist.online && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-green-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                  {d.online}
                </span>
              )}
              {artist.instagram_followers > 0 && (
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
                  {d.followersInstagram.replace("{n}", formatFollowers(artist.instagram_followers))}
                </span>
              )}
              {artist.tiktok_followers > 0 && (
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
                  {d.followersTiktok.replace("{n}", formatFollowers(artist.tiktok_followers))}
                </span>
              )}
            </div>

            {links.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {links.map((l) => (
                  <a
                    key={l.label}
                    href={l.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-border bg-surface-2 px-3.5 py-1.5 text-sm transition hover:border-brand/50"
                  >
                    {l.label} ↗
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Statistiekenbalk: vertrouwen in één oogopslag. */}
        <div className="mt-4 flex overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex-1 px-3 py-3 text-center">
            <div className="text-lg font-semibold">{artist.rating.toFixed(1)}★</div>
            <div className="text-xs text-muted">
              {artist.reviews_count} {d.statReviews}
            </div>
          </div>
          <div className="flex-1 border-l border-border px-3 py-3 text-center">
            <div className="text-lg font-semibold">{artist.total_bookings}</div>
            <div className="text-xs text-muted">{d.statBookings}</div>
          </div>
          <div className="flex-1 border-l border-border px-3 py-3 text-center">
            <div className="text-lg font-semibold">{tenure}</div>
            <div className="text-xs text-muted">{d.tenureLabel}</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.6fr_1fr]">
          {/* Linker kolom: inhoud */}
          <div className="flex flex-col gap-4">
            {artist.bio && (
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="text-base font-semibold tracking-tight">{d.aboutHeading}</h2>
                <p className="mt-2 whitespace-pre-line leading-relaxed text-muted">
                  {artist.bio}
                </p>
              </section>
            )}

            {(posts.length > 0 || isOwner) && (
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="text-base font-semibold tracking-tight">
                  {t.profile.forYouHeading}
                </h2>
                {isOwner && profile && (
                  <div className="mt-3">
                    <ForYouComposer userId={profile.id} gigs={ownerGigs} />
                  </div>
                )}
                <DjFeed
                  posts={posts}
                  locale={locale}
                  hideHeading
                  manage={isOwner}
                  labels={{
                    heading: t.profile.forYouHeading,
                    empty: isOwner ? t.profile.forYouEmptyOwn : t.profile.forYouEmptyPublic,
                    gig: t.profile.forYouGigLabel,
                    remove: t.profile.forYouRemove,
                  }}
                />
              </section>
            )}

            {media.length > 0 && (
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="text-base font-semibold tracking-tight">
                  {d.mediaHeading} <span className="text-muted">· {media.length}</span>
                </h2>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {media.map((m) =>
                    m.kind === "video" ? (
                      <video
                        key={m.id}
                        src={m.url}
                        className="aspect-square w-full rounded-xl border border-border bg-black object-cover"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={m.id}
                        src={m.url}
                        alt=""
                        className="aspect-square w-full rounded-xl border border-border object-cover"
                      />
                    ),
                  )}
                </div>
              </section>
            )}

            {reviews.length > 0 && (
              <section className="rounded-2xl border border-border bg-surface p-5">
                <h2 className="text-base font-semibold tracking-tight">
                  {d.reviews} <span className="text-muted">· {artist.reviews_count}</span>
                </h2>
                <div className="mt-3 flex flex-col divide-y divide-border">
                  {reviews.map((r) => (
                    <div key={r.id} className="py-3 first:pt-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">
                          {r.reviewer_name ?? d.anonymous}
                        </span>
                        <Stars rating={r.rating} />
                      </div>
                      {r.comment && (
                        <p className="mt-1.5 text-sm text-muted">{r.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Rechter kolom: boeken + shows */}
          <aside className="flex flex-col gap-4 lg:self-start">
            <div id="boeken" className="scroll-mt-4 rounded-2xl border border-border bg-surface p-5">
              <h2 className="mb-3 text-base font-semibold tracking-tight">
                {d.bookHeading}
              </h2>
              <EquipmentPlanner
                equipmentItems={artist.equipment_items ?? []}
                equipmentPrices={equipmentPrices}
                equipmentText={artist.equipment}
                soundSuppliers={soundSuppliers.slice(0, 3).map(toMini)}
                lightSuppliers={lightSuppliers.slice(0, 3).map(toMini)}
              />
              <div className="mt-4">
                <BookForm
                  artistId={artist.id}
                  baseGage={artist.base_gage}
                  djVatRegistered={djVatRegistered}
                  isLoggedIn={!!profile}
                  emailConfirmed={emailConfirmed}
                  availability={availability}
                  bookedByDate={bookedByDate}
                  company={
                    profile
                      ? {
                          name: profile.company_name,
                          vat: profile.vat_number,
                          email: profile.invoice_email,
                        }
                      : undefined
                  }
                />
              </div>
            </div>

            <section className="rounded-2xl border border-border bg-surface p-5">
              <h2 className="text-base font-semibold tracking-tight">
                {d.upcomingShows}
              </h2>
              {shows.length === 0 ? (
                <p className="mt-2 text-sm text-muted">{d.noPublicShows}</p>
              ) : (
                <ul className="mt-3 flex flex-col gap-3">
                  {shows.map((show) => {
                    const { day, month } = formatShowDate(show.event_date, d.months)
                    return (
                      <li key={show.id} className="flex items-center gap-4">
                        <div className="flex h-12 w-12 flex-none flex-col items-center justify-center rounded-xl bg-surface-2 text-center">
                          <span className="text-base font-semibold leading-none">{day}</span>
                          <span className="text-[10px] uppercase text-muted">{month}</span>
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {show.venue_name ?? d.venueTbd}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {[show.city, show.start_time?.slice(0, 5)]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </aside>
        </div>
      </EquipmentSelectionProvider>
    </main>
  )
}
