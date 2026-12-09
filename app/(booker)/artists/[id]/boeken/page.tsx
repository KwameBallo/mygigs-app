import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { BookingWizard } from "../booking-wizard"
import { EquipmentSelectionProvider } from "../equipment-selection"
import { type MiniSupplier } from "../equipment-planner"
import { getArtist } from "@/lib/data/artists"
import { getSuppliers, type Supplier } from "@/lib/data/suppliers"
import { createAdminClient } from "@/lib/supabase/admin"
import { getViewer } from "@/lib/auth"
import { getI18n } from "@/lib/i18n"
import { dict } from "../i18n"

export default async function BookArtistPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const { locale, t } = await getI18n()
  const d = dict[locale]
  const b = t.booking

  const [artist, viewer] = await Promise.all([getArtist(id), getViewer()])
  if (!artist) notFound()
  const { profile, emailConfirmed } = viewer

  // Niet ingelogd? Door naar inloggen en daarna terug naar deze boekpagina.
  if (!profile) {
    redirect(`/login?next=/artists/${id}/boeken`)
  }

  const supabase = await createAdminClient()
  const todayStr = new Date().toISOString().slice(0, 10)

  // Beschikbare dagen (agenda) en al bezette tijdvakken (alleen tijden, geen PII).
  const [{ data: availRows }, { data: djBookings }, { data: djBilling }] =
    await Promise.all([
      supabase
        .from("artist_availability")
        .select("date, start_time, end_time")
        .eq("artist_id", artist.id)
        .eq("status", "available")
        .gte("date", todayStr)
        .order("date", { ascending: true }),
      supabase
        .from("bookings")
        .select("event_date, start_time, end_time")
        .eq("artist_id", artist.id)
        .in("status", ["accepted", "paid", "completed"])
        .gte("event_date", todayStr),
      supabase
        .from("artist_billing")
        .select("is_vat_registered")
        .eq("artist_id", artist.id)
        .maybeSingle(),
    ])

  const availability = (availRows ?? []).map((r) => ({
    date: r.date,
    start: r.start_time ?? null,
    end: r.end_time ?? null,
  }))
  const bookedByDate: Record<string, { start: string; end: string }[]> = {}
  for (const bk of djBookings ?? []) {
    if (!bk.start_time || !bk.end_time) continue
    ;(bookedByDate[bk.event_date] ??= []).push({
      start: bk.start_time.slice(0, 5),
      end: bk.end_time.slice(0, 5),
    })
  }
  const djVatRegistered = djBilling?.is_vat_registered ?? false

  // Verhuur aanbieden zodra de DJ geluid of licht mist.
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

  const equipmentPrices: Record<string, number> =
    (artist.equipment_prices as Record<string, number> | null) ?? {}

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 pb-16 pt-4 sm:px-6">
      <Link
        href={`/artists/${id}`}
        className="text-sm text-muted hover:text-foreground"
      >
        ← {artist.stage_name}
      </Link>

      {!emailConfirmed ? (
        <div className="mt-4 rounded-3xl border border-border bg-surface p-6">
          <h1 className="text-lg font-semibold tracking-tight">
            {b.confirmEmailTitle}
          </h1>
          <p className="mt-2 text-sm text-muted">{b.confirmEmailBody}</p>
          <p className="mt-3 text-xs text-muted">{b.confirmEmailSpam}</p>
        </div>
      ) : (
        <div className="mt-4">
          <EquipmentSelectionProvider prices={equipmentPrices}>
            <BookingWizard
              artistId={artist.id}
              artistName={artist.stage_name}
              baseGage={artist.base_gage}
              djVatRegistered={djVatRegistered}
              availability={availability}
              bookedByDate={bookedByDate}
              equipmentItems={artist.equipment_items ?? []}
              equipmentPrices={equipmentPrices}
              equipmentText={artist.equipment}
              soundSuppliers={soundSuppliers.slice(0, 3).map(toMini)}
              lightSuppliers={lightSuppliers.slice(0, 3).map(toMini)}
              company={{
                name: profile.company_name,
                vat: profile.vat_number,
                email: profile.invoice_email,
              }}
            />
          </EquipmentSelectionProvider>
        </div>
      )}
    </main>
  )
}
