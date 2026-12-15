import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getI18n } from "@/lib/i18n"
import { getGenres, getDjPosts } from "@/lib/data/artists"
import { PROVINCES } from "@/lib/utils/provinces"
import { saveArtistProfile, saveArtistBilling } from "./actions"
import { GenrePicker } from "./genre-picker"
import { MediaManager } from "./media-manager"
import { ForYouComposer, type ShareableGig } from "./for-you-composer"
import { DjFeed } from "@/components/dj-feed"
import { AvatarUploader } from "./avatar-uploader"
import { RulesAccept } from "./rules-accept"
import { HOUSE_RULES_VERSION } from "@/lib/rules"
import { ProvinceMap } from "./province-map"
import { EquipmentPicker } from "./equipment-picker"

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ billing?: string }>
}) {
  const { billing: billingStatus } = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login?next=/profile")

  // Het DJ-profiel is alleen voor goedgekeurde DJ's. Organisatoren moeten eerst
  // een aanvraag doen die een beheerder goedkeurt.
  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle()
  if (me?.role !== "artist" && me?.role !== "both") redirect("/dj-aanvraag")

  const { locale, t } = await getI18n()
  const p = t.profile
  const d = t.dashboard

  const [{ data: artist }, genres] = await Promise.all([
    supabase.from("artists").select("*").eq("user_id", user.id).maybeSingle(),
    getGenres(),
  ])

  let selectedGenres: number[] = []
  const rates: Record<string, number> = {}
  let media: { id: string; url: string; kind: string; path: string | null }[] = []
  let posts: Awaited<ReturnType<typeof getDjPosts>> = []
  let gigs: ShareableGig[] = []
  let billing: {
    invoice_name: string | null
    invoice_address: string | null
    kvk_number: string | null
    vat_number: string | null
    is_vat_registered: boolean
    payout_iban: string | null
    payout_holder: string | null
  } | null = null
  if (artist) {
    const [{ data: ag }, { data: pr }, { data: md }, { data: bl }, feed, { data: bk }] =
      await Promise.all([
        supabase.from("artist_genres").select("genre_id").eq("artist_id", artist.id),
        supabase
          .from("artist_province_rates")
          .select("province, gage")
          .eq("artist_id", artist.id),
        supabase
          .from("artist_media")
          .select("id, url, kind, path")
          .eq("artist_id", artist.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("artist_billing")
          .select("invoice_name, invoice_address, kvk_number, vat_number, is_vat_registered, payout_iban, payout_holder")
          .eq("artist_id", artist.id)
          .maybeSingle(),
        getDjPosts(artist.id),
        // Deelbare optredens: alleen bevestigde eigen boekingen, en alleen stad
        // en datum (geen klantgegevens, AVG).
        supabase
          .from("bookings")
          .select("id, city, event_date")
          .eq("artist_id", artist.id)
          .in("status", ["accepted", "paid", "completed"])
          .order("event_date", { ascending: false })
          .limit(20),
      ])
    selectedGenres = (ag ?? []).map((r) => r.genre_id)
    for (const r of pr ?? []) rates[r.province] = r.gage
    media = md ?? []
    posts = feed
    gigs = (bk ?? []).map((b) => ({
      id: b.id,
      label: [b.city, b.event_date].filter(Boolean).join(" · "),
    }))
    billing = bl
  }
  // Val terug op de primaire genre_id als er nog geen meervoudige genres zijn.
  if (selectedGenres.length === 0 && artist?.genre_id) {
    selectedGenres = [artist.genre_id]
  }
  const equipmentPrices: Record<string, number> =
    (artist?.equipment_prices as Record<string, number> | null) ?? {}

  // Profielvolledigheid: elke ontbrekende stap kost boekingen. (Verplaatst van
  // het dashboard naar hier, zodat de checklist bij het profiel zelf staat.)
  const hasSocial = !!(
    artist?.instagram_url ||
    artist?.tiktok_url ||
    artist?.spotify_url ||
    artist?.soundcloud_url ||
    artist?.mixcloud_url
  )
  const checks = artist
    ? [
        { label: d.checkPhoto, done: !!artist.avatar_url },
        { label: d.checkBio, done: !!artist.bio },
        { label: d.checkGage, done: artist.base_gage > 0 },
        { label: d.checkGenre, done: selectedGenres.length > 0 },
        { label: d.checkCity, done: !!artist.home_city },
        { label: d.checkSocial, done: hasSocial },
      ]
    : []
  const doneCount = checks.filter((c) => c.done).length
  const completePct = checks.length
    ? Math.round((doneCount / checks.length) * 100)
    : 0
  const missingChecks = checks.filter((c) => !c.done)

  const initials = (artist?.stage_name ?? "?")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10">
      <h1 className="font-display text-[28px] font-extrabold tracking-tight sm:text-3xl">
        {artist ? p.titleEdit : p.titleCreate}
      </h1>
      <p className="mt-2 text-sm text-muted">{p.subtitle}</p>

      {artist && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-[22px] border border-brand/25 bg-brand/[0.08] p-4 shadow-[0_18px_44px_-28px_rgba(255,106,0,0.4)] backdrop-blur-xl">
          <div className="flex items-center gap-2 text-sm font-semibold text-brand">
            <span className="bk-live-dot flex h-2 w-2 rounded-full bg-green-400" />
            {p.liveBadge}
          </div>
          <Link
            href={`/artists/${artist.id}`}
            className="auth-cta ml-auto rounded-full px-4 py-1.5 text-sm font-semibold text-black transition hover:brightness-105"
          >
            {p.viewPublic}
          </Link>
        </div>
      )}

      {/* Profielvolledigheid: alleen tonen als nog niet 100%. */}
      {artist && completePct < 100 && (
        <div className="mt-6 rounded-[26px] border border-white/10 bg-surface/70 p-5 shadow-2xl backdrop-blur-xl">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="font-display text-base font-extrabold tracking-tight">
                {d.completeTitle}
              </p>
              <p className="mt-0.5 text-sm text-muted">
                {d.completeBody.replace("{pct}", String(completePct))}
              </p>
            </div>
            <span className="font-display text-2xl font-extrabold tracking-tight text-brand">
              {completePct}%
            </span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-strong to-brand transition-all"
              style={{ width: `${completePct}%` }}
            />
          </div>
          {missingChecks.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {missingChecks.map((c) => (
                <span
                  key={c.label}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted"
                >
                  + {c.label}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {artist && (
        <section
          className="mt-6 rounded-[26px] border border-white/10 bg-surface/70 p-5 shadow-2xl backdrop-blur-xl sm:p-6"
          data-tour="profile-billing"
        >
          <h2 className="font-display text-lg font-extrabold tracking-tight">
            {p.billingHeading}
          </h2>
          <p className="mb-3 mt-0.5 text-xs text-muted">{p.billingHint}</p>

          {/* Uitleg KVK-inschrijving + KOR (tijdelijk) bij het opzetten als DJ. */}
          <div className="mb-4 rounded-2xl border border-brand/30 bg-brand/5 p-4 text-xs leading-relaxed text-muted">
            <p className="text-sm font-medium text-foreground">
              {p.kvkInfoTitle}
            </p>
            <ul className="mt-2 flex flex-col gap-1.5">
              <li>{p.kvkInfo1}</li>
              <li>{p.kvkInfo2}</li>
              <li>{p.kvkInfo3}</li>
            </ul>
            <p className="mt-2.5 italic">{p.kvkInfoDisclaimer}</p>
          </div>

          {billingStatus === "ok" && (
            <div className="mb-3 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-2.5 text-sm text-green-300">
              {p.billingSaved}
            </div>
          )}
          {billingStatus === "err" && (
            <div className="mb-3 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
              {p.billingError}
            </div>
          )}
          <form action={saveArtistBilling} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-muted">{p.billingName}</span>
              <input
                name="invoice_name"
                defaultValue={billing?.invoice_name ?? ""}
                placeholder={p.billingNamePlaceholder}
                className="input h-10"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-muted">{p.billingAddress}</span>
              <input
                name="invoice_address"
                defaultValue={billing?.invoice_address ?? ""}
                placeholder={p.billingAddressPlaceholder}
                className="input h-10"
              />
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">{p.billingKvk}</span>
                <input
                  name="kvk_number"
                  defaultValue={billing?.kvk_number ?? ""}
                  placeholder="12345678"
                  className="input h-10"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">{p.billingVat}</span>
                <input
                  name="vat_number"
                  defaultValue={billing?.vat_number ?? ""}
                  placeholder="NL000000000B00"
                  className="input h-10"
                />
              </label>
            </div>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                name="is_vat_registered"
                defaultChecked={billing?.is_vat_registered ?? false}
                className="h-4 w-4 accent-brand"
              />
              <span className="text-sm">{p.billingVatRegistered}</span>
            </label>
            <p className="text-xs text-muted">{p.billingKorNote}</p>

            <div className="mt-2 flex flex-col gap-3 border-t border-border pt-4">
              <div>
                <p className="text-sm font-medium">{p.payoutHeading}</p>
                <p className="mt-0.5 text-xs text-muted">{p.payoutHint}</p>
              </div>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">{p.payoutIban}</span>
                <input
                  name="payout_iban"
                  defaultValue={billing?.payout_iban ?? ""}
                  placeholder="NL00 BANK 0000 0000 00"
                  autoComplete="off"
                  className="input h-10"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs text-muted">{p.payoutHolder}</span>
                <input
                  name="payout_holder"
                  defaultValue={billing?.payout_holder ?? ""}
                  placeholder={p.payoutHolderPlaceholder}
                  autoComplete="off"
                  className="input h-10"
                />
              </label>
            </div>

            <button
              type="submit"
              className="auth-cta mt-1 h-11 self-start rounded-full px-6 font-semibold text-black transition hover:brightness-105"
            >
              {p.billingSave}
            </button>
          </form>
        </section>
      )}

      {artist && (
        <section
          className="mt-6 rounded-[26px] border border-white/10 bg-surface/70 p-5 shadow-2xl backdrop-blur-xl sm:p-6"
          data-tour="profile-rules"
        >
          <h2 className="font-display text-lg font-extrabold tracking-tight">
            {p.rulesHeading}
          </h2>
          <p className="mb-3 mt-0.5 text-xs text-muted">{p.rulesHint}</p>
          <div className="flex flex-col gap-4">
            <RulesAccept
              acceptedAt={
                (artist as { rules_accepted_at?: string | null }).rules_accepted_at ??
                null
              }
              acceptedVersion={
                (artist as { rules_version?: number | null }).rules_version ?? null
              }
              currentVersion={HOUSE_RULES_VERSION}
            />
          </div>
        </section>
      )}

      {artist && (
        <section className="mt-6 rounded-[26px] border border-white/10 bg-surface/70 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
          <h2 className="font-display text-lg font-extrabold tracking-tight">
            {p.photoHeading}
          </h2>
          <p className="mb-3 mt-0.5 text-xs text-muted">{p.photoHint}</p>
          <AvatarUploader
            userId={user.id}
            initialUrl={artist.avatar_url}
            initials={initials}
          />
        </section>
      )}

      {artist && (
        <section className="mt-6 rounded-[26px] border border-white/10 bg-surface/70 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
          <h2 className="font-display text-lg font-extrabold tracking-tight">
            {p.mediaHeading}
          </h2>
          <p className="mb-3 mt-0.5 text-xs text-muted">{p.mediaHint}</p>
          <MediaManager artistId={artist.id} userId={user.id} initial={media} />
        </section>
      )}

      {artist && (
        <section className="mt-6 rounded-[26px] border border-white/10 bg-surface/70 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
          <h2 className="font-display text-lg font-extrabold tracking-tight">
            {p.forYouHeading}
          </h2>
          <p className="mb-3 mt-0.5 text-xs text-muted">{p.forYouHint}</p>
          <ForYouComposer userId={user.id} gigs={gigs} />
          <DjFeed
            posts={posts}
            locale={locale}
            manage
            hideHeading
            labels={{
              heading: p.forYouHeading,
              empty: p.forYouEmptyOwn,
              gig: p.forYouGigLabel,
              remove: p.forYouRemove,
            }}
          />
        </section>
      )}

      <form
        action={saveArtistProfile}
        className="mt-6 flex flex-col gap-5 rounded-[26px] border border-white/10 bg-surface/70 p-5 shadow-2xl backdrop-blur-xl sm:p-6"
      >
        <h2 className="font-display text-lg font-extrabold tracking-tight">
          {p.detailsHeading}
        </h2>
        <Field label={p.djName} required>
          <input
            name="stage_name"
            required
            defaultValue={artist?.stage_name ?? ""}
            placeholder={p.djNamePlaceholder}
            className="input h-11"
          />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label={p.province}>
            <select
              name="province"
              defaultValue={artist?.province ?? ""}
              className="input h-11"
            >
              <option value="">{p.chooseProvince}</option>
              {PROVINCES.map((prov) => (
                <option key={prov.name} value={prov.name}>
                  {prov.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={p.homeCity}>
            <input
              name="home_city"
              defaultValue={artist?.home_city ?? ""}
              placeholder={p.homeCityPlaceholder}
              className="input h-11"
            />
          </Field>
        </div>

        <Field label={p.baseGage}>
          <input
            name="base_gage"
            type="number"
            min={0}
            step={50}
            defaultValue={artist?.base_gage ?? 0}
            className="input h-11"
          />
          <span className="text-xs text-muted">{p.baseGageHint}</span>
        </Field>

        {/* Genres, zoek & kies meerdere stijlen */}
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-display text-lg font-extrabold tracking-tight">
            {p.genresHeading}
          </legend>
          <GenrePicker genres={genres} initial={selectedGenres} />
        </fieldset>

        {/* Apparatuur, met huurprijs per item */}
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-display text-lg font-extrabold tracking-tight">
            {p.equipmentHeading}
          </legend>
          <span className="-mt-1 mb-1 text-xs text-muted">
            {p.equipmentHint}
          </span>
          <EquipmentPicker
            initialItems={artist?.equipment_items ?? []}
            initialPrices={equipmentPrices}
          />
          <input
            name="equipment"
            defaultValue={artist?.equipment ?? ""}
            placeholder={p.equipmentDetailsPlaceholder}
            className="input mt-1 h-11"
          />
        </fieldset>

        {/* Prijs + bereik per provincie */}
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-display text-lg font-extrabold tracking-tight">
            {p.pricePerProvinceHeading}
          </legend>
          <span className="-mt-1 text-xs text-muted">
            {p.pricePerProvinceHint}
          </span>
          <div className="mt-2">
            <ProvinceMap initial={rates} />
          </div>
        </fieldset>

        <Field label={p.bio}>
          <textarea
            name="bio"
            rows={4}
            defaultValue={artist?.bio ?? ""}
            placeholder={p.bioPlaceholder}
            className="input py-3"
          />
        </Field>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Instagram">
            <input
              name="instagram_url"
              defaultValue={artist?.instagram_url ?? ""}
              placeholder="https://instagram.com/jouwnaam"
              className="input h-11"
            />
          </Field>
          <Field label="TikTok">
            <input
              name="tiktok_url"
              defaultValue={artist?.tiktok_url ?? ""}
              placeholder="https://tiktok.com/@jouwnaam"
              className="input h-11"
            />
          </Field>
        </div>
        <span className="-mt-2 text-xs text-muted">{p.socialSaveHint}</span>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <Field label="Spotify">
            <input
              name="spotify_url"
              defaultValue={artist?.spotify_url ?? ""}
              placeholder="https://..."
              className="input h-11"
            />
          </Field>
          <Field label="SoundCloud">
            <input
              name="soundcloud_url"
              defaultValue={artist?.soundcloud_url ?? ""}
              placeholder="https://..."
              className="input h-11"
            />
          </Field>
          <Field label="Mixcloud">
            <input
              name="mixcloud_url"
              defaultValue={artist?.mixcloud_url ?? ""}
              placeholder="https://..."
              className="input h-11"
            />
          </Field>
        </div>

        <button
          type="submit"
          className="auth-cta mt-2 h-12 rounded-full px-6 font-semibold text-black transition hover:brightness-105"
        >
          {artist ? p.save : p.create}
        </button>
      </form>
    </main>
  )
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">
        {label}
        {required && <span className="text-brand"> *</span>}
      </span>
      {children}
    </label>
  )
}
