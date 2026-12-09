"use client"

import { useState } from "react"
import Link from "next/link"
import { createBooking } from "./actions"
import { useEquipmentSelection } from "./equipment-selection"
import { EquipmentPlanner, type MiniSupplier } from "./equipment-planner"
import { AddressAutocomplete } from "@/components/address-autocomplete"
import {
  hhmm,
  rangeHours,
  withinWindow,
  formatDuration,
  rangesOverlap,
  BOOKING_BUFFER_MIN,
} from "@/lib/time"
import { useT } from "@/components/i18n-provider"
import {
  priceBreakdown,
  vatBreakdown,
  formatEuro,
  formatPercent,
  VAT_RATE,
} from "@/lib/utils/pricing"

type BookingType = "prive" | "zakelijk"

// Boeken als een wizard: slide voor slide één onderdeel invullen. Alle stappen
// staan in één formulier (verborgen stappen blijven gemonteerd), zodat bij
// versturen elk veld meegaat. De server-actie createBooking verifieert alles
// opnieuw en begrenst de volgorde dus niet alleen hier.
export function BookingWizard({
  artistId,
  artistName,
  baseGage,
  djVatRegistered,
  company,
  availability = [],
  bookedByDate = {},
  equipmentItems,
  equipmentPrices,
  equipmentText,
  soundSuppliers,
  lightSuppliers,
}: {
  artistId: string
  artistName: string
  baseGage: number
  djVatRegistered: boolean
  company?: { name: string | null; vat: string | null; email: string | null }
  availability?: { date: string; start: string | null; end: string | null }[]
  bookedByDate?: Record<string, { start: string; end: string }[]>
  equipmentItems: string[]
  equipmentPrices: Record<string, number>
  equipmentText: string | null
  soundSuppliers: MiniSupplier[]
  lightSuppliers: MiniSupplier[]
}) {
  const { locale, t } = useT()
  const b = t.booking
  const dateLocale = locale === "nl" ? "nl-NL" : "en-GB"

  const [type, setType] = useState<BookingType>("prive")
  const hasAgenda = availability.length > 0
  const availableDates = availability.map((a) => a.date)
  const windowByDate: Record<string, { start: string; end: string }> =
    Object.fromEntries(
      availability.map((a) => [a.date, { start: hhmm(a.start), end: hhmm(a.end) }]),
    )
  const [date, setDate] = useState("")
  const dateBlocked = hasAgenda && date !== "" && !availableDates.includes(date)
  const dayWindow = date ? windowByDate[date] : undefined

  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const hours = rangeHours(startTime, endTime)
  const durationText = formatDuration(startTime, endTime, b.hoursUnit, b.minUnit)
  const bookedSlots = date ? (bookedByDate[date] ?? []) : []
  const timeMissing = !startTime || !endTime
  const timeInvalid = !timeMissing && hours <= 0
  const outsideWindow =
    !timeMissing &&
    !timeInvalid &&
    !!dayWindow?.start &&
    !!dayWindow?.end &&
    !withinWindow(startTime, endTime, dayWindow.start, dayWindow.end)
  const overlapsBooked =
    !timeMissing &&
    !timeInvalid &&
    bookedSlots.some((s) =>
      rangesOverlap(startTime, endTime, s.start, s.end, BOOKING_BUFFER_MIN),
    )
  const timeBlocked = timeMissing || timeInvalid || outsideWindow || overlapsBooked

  function chooseDate(dt: string) {
    setDate(dt)
    const w = windowByDate[dt]
    setStartTime(w?.start ?? "")
    setEndTime(w?.end ?? "")
  }

  const [addressId, setAddressId] = useState<string | null>(null)
  const { selected, equipmentCost } = useEquipmentSelection()

  const { gage, equipment, total: grossIncl } = priceBreakdown(
    Math.round(baseGage * hours),
    equipmentCost,
  )
  const { vat: vatIncl } = vatBreakdown(grossIncl)
  const netZak = gage + equipment
  const vatZak = djVatRegistered ? Math.round(netZak * VAT_RATE * 100) / 100 : 0
  const grossZak = netZak + vatZak

  const cannotSubmit = dateBlocked || !addressId || !date || timeBlocked

  // De stappen, afhankelijk van privé/zakelijk.
  const steps = [
    "type",
    "date",
    "time",
    "location",
    "equipment",
    ...(type === "zakelijk" ? (["business"] as const) : []),
    "review",
  ] as const
  const [step, setStep] = useState(0)
  const current = steps[Math.min(step, steps.length - 1)]
  const total = steps.length
  const idx = Math.min(step, steps.length - 1)

  // Mag je vanaf deze stap verder?
  const stepValid: Record<string, boolean> = {
    type: true,
    date: !!date && !dateBlocked,
    time: !timeBlocked,
    location: !!addressId,
    equipment: true,
    business: true,
    review: !cannotSubmit,
  }
  const canNext = stepValid[current]

  const titleByStep: Record<string, string> = {
    type: b.stepTypeTitle,
    date: b.stepDateTitle,
    time: b.stepTimeTitle,
    location: b.stepLocationTitle,
    equipment: b.stepEquipmentTitle,
    business: b.stepBusinessTitle,
    review: b.stepReviewTitle,
  }

  function show(name: string) {
    return current === name ? "" : "hidden"
  }

  return (
    <form
      action={createBooking}
      className="flex flex-col rounded-3xl border border-border bg-surface"
    >
      {/* Verborgen velden die de server leest. */}
      <input type="hidden" name="artist_id" value={artistId} />
      <input type="hidden" name="booking_type" value={type} />
      <input type="hidden" name="start_time" value={startTime} />
      <input type="hidden" name="end_time" value={endTime} />
      <input type="hidden" name="hours" value={hours} />
      {[...selected].map((item) => (
        <input key={item} type="hidden" name="dj_equipment" value={item} />
      ))}

      {/* Voortgang */}
      <div className="border-b border-border p-5">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>{b.wizardStepOf.replace("{n}", String(idx + 1)).replace("{total}", String(total))}</span>
          <span>{artistName}</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-brand transition-all"
            style={{ width: `${((idx + 1) / total) * 100}%` }}
          />
        </div>
        <h1 className="mt-3 text-xl font-semibold tracking-tight">
          {titleByStep[current]}
        </h1>
      </div>

      <div className="p-5">
        {/* Stap: type + gelegenheid */}
        <div className={`flex flex-col gap-4 ${show("type")}`}>
          <div className="grid grid-cols-2 gap-2">
            <TypeOption value="prive" title={b.typePrivateTitle} desc={b.typePrivateDesc} active={type === "prive"} onSelect={setType} />
            <TypeOption value="zakelijk" title={b.typeBusinessTitle} desc={b.typeBusinessDesc} active={type === "zakelijk"} onSelect={setType} />
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{b.occasionLabel}</span>
            <input
              name="occasion"
              type="text"
              placeholder={type === "zakelijk" ? b.occasionPlaceholderBusiness : b.occasionPlaceholderPrivate}
              className="input"
            />
          </label>
        </div>

        {/* Stap: datum */}
        <div className={`flex flex-col gap-1.5 ${show("date")}`}>
          <span className="text-sm font-medium">{b.dateLabel}</span>
          <input
            name="event_date"
            type="date"
            value={date}
            onChange={(e) => chooseDate(e.currentTarget.value)}
            className="input"
          />
          {hasAgenda && (
            <>
              <span className="text-xs text-muted">{b.availabilityNote}</span>
              <div className="flex flex-wrap gap-1.5">
                {availableDates.map((dt) => (
                  <button
                    key={dt}
                    type="button"
                    onClick={() => chooseDate(dt)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      date === dt
                        ? "border-brand bg-brand/20 text-brand"
                        : "border-border text-muted hover:border-brand/50 hover:text-foreground"
                    }`}
                  >
                    {new Date(dt).toLocaleDateString(dateLocale, { day: "numeric", month: "short" })}
                  </button>
                ))}
              </div>
            </>
          )}
          {dateBlocked && <span className="text-xs text-red-400">{b.dateUnavailable}</span>}
          {date && !dateBlocked && (
            <span className="text-xs text-muted">
              {dayWindow?.start && dayWindow?.end
                ? b.availableWindow.replace("{from}", dayWindow.start).replace("{to}", dayWindow.end)
                : b.availableAllDay}
            </span>
          )}
        </div>

        {/* Stap: tijd */}
        <div className={`flex flex-col gap-1.5 ${show("time")}`}>
          <span className="text-sm font-medium">{b.timeLabel}</span>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted">{b.startTimeLabel}</span>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.currentTarget.value)} className="input" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted">{b.endTimeLabel}</span>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.currentTarget.value)} className="input" />
            </label>
          </div>
          {!timeBlocked && hours > 0 && (
            <span className="text-xs text-muted">
              {b.durationComputed.replace("{h}", durationText)} · {b.hourlyNote.replace("{rate}", formatEuro(baseGage))}
            </span>
          )}
          {timeInvalid && <span className="text-xs text-red-400">{b.timeInvalid}</span>}
          {outsideWindow && <span className="text-xs text-red-400">{b.timeOutsideWindow}</span>}
          {overlapsBooked && <span className="text-xs text-red-400">{b.timeOverlap}</span>}
          {bookedSlots.length > 0 && (
            <span className="text-xs text-muted">
              {b.bookedSlotsLabel} {bookedSlots.map((s) => `${s.start} - ${s.end}`).join(", ")}
            </span>
          )}
        </div>

        {/* Stap: locatie */}
        <div className={`flex flex-col gap-4 ${show("location")}`}>
          <AddressAutocomplete onSelect={setAddressId} />
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{b.venueLabel}</span>
            <input name="venue_name" type="text" placeholder={b.venuePlaceholder} className="input" />
          </label>
        </div>

        {/* Stap: apparatuur */}
        <div className={show("equipment")}>
          <EquipmentPlanner
            equipmentItems={equipmentItems}
            equipmentPrices={equipmentPrices}
            equipmentText={equipmentText}
            soundSuppliers={soundSuppliers}
            lightSuppliers={lightSuppliers}
          />
        </div>

        {/* Stap: zakelijke factuurgegevens (alleen zakelijk) */}
        <div className={`flex flex-col gap-3 ${show("business")}`}>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{b.companyLabel}</span>
            <input name="company_name" type="text" defaultValue={company?.name ?? ""} placeholder={b.companyPlaceholder} className="input" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{b.vatLabel}</span>
            <input name="vat_number" type="text" defaultValue={company?.vat ?? ""} placeholder="NL000000000B00" className="input" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{b.invoiceEmailLabel}</span>
            <input name="invoice_email" type="email" defaultValue={company?.email ?? ""} placeholder={b.invoiceEmailPlaceholder} className="input" />
          </label>
          {(company?.name || company?.vat || company?.email) && (
            <p className="text-xs text-muted">
              {b.prefilledPre}
              <Link href="/settings" className="text-brand hover:underline">{b.prefilledLink}</Link>.
            </p>
          )}
        </div>

        {/* Stap: controleren + bericht + prijs + versturen */}
        <div className={`flex flex-col gap-4 ${show("review")}`}>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{b.messageLabel}</span>
            <textarea name="message" rows={3} placeholder={b.messagePlaceholder} className="input resize-none" />
          </label>

          <div className="rounded-xl border border-border bg-surface-2 p-4 text-sm">
            {type === "zakelijk" ? (
              djVatRegistered ? (
                <>
                  <Row label={`${b.gage} · ${durationText} ${b.gageExcl}`} value={formatEuro(gage)} />
                  {equipment > 0 && <Row label={b.equipmentExcl} value={formatEuro(equipment)} />}
                  <div className="my-2 border-t border-border" />
                  <Row label={b.subtotalExcl} value={formatEuro(netZak)} strong />
                  <Row label={`${b.vatRow} (${formatPercent(VAT_RATE)})`} value={formatEuro(vatZak)} />
                  <Row label={b.totalIncl} value={formatEuro(grossZak)} />
                  <p className="mt-2 text-xs text-muted">{b.businessNote}</p>
                </>
              ) : (
                <>
                  <Row label={`${b.gage} · ${durationText}`} value={formatEuro(gage)} />
                  {equipment > 0 && <Row label={b.equipmentRent} value={formatEuro(equipment)} />}
                  <div className="my-2 border-t border-border" />
                  <Row label={b.totalLabel} value={formatEuro(grossZak)} strong />
                  <p className="mt-2 text-xs text-muted">{b.korNote}</p>
                </>
              )
            ) : (
              <>
                <Row label={`${b.gage} · ${durationText}`} value={formatEuro(gage)} />
                {equipment > 0 && <Row label={b.equipmentRent} value={formatEuro(equipment)} />}
                <div className="my-2 border-t border-border" />
                <Row label={b.youPayIncl} value={formatEuro(grossIncl)} strong />
                <Row label={`${b.ofWhichVat} (${formatPercent(VAT_RATE)})`} value={formatEuro(vatIncl)} />
                <p className="mt-2 text-xs text-muted">{b.privateNote}</p>
              </>
            )}
            {equipment > 0 && <p className="mt-2 text-xs text-muted">{b.equipmentNote}</p>}
            <p className="mt-2 text-xs text-muted">{b.payAfterAccept}</p>
          </div>
          {cannotSubmit && <span className="text-xs text-muted">{b.addressRequired}</span>}
          <p className="text-center text-xs text-muted">{b.escrowNote}</p>
        </div>
      </div>

      {/* Navigatie */}
      <div className="flex items-center justify-between gap-3 border-t border-border p-5">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={idx === 0}
          className="rounded-full border border-border px-5 py-2.5 text-sm font-medium transition hover:border-brand/50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {b.wizardBack}
        </button>
        {current === "review" ? (
          <button
            type="submit"
            disabled={cannotSubmit}
            className="rounded-full bg-brand px-7 py-2.5 text-sm font-medium text-black transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-40"
          >
            {b.submit}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
            disabled={!canNext}
            className="rounded-full bg-brand px-7 py-2.5 text-sm font-medium text-black transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-40"
          >
            {b.wizardNext}
          </button>
        )}
      </div>
    </form>
  )
}

function TypeOption({
  value,
  title,
  desc,
  active,
  onSelect,
}: {
  value: BookingType
  title: string
  desc: string
  active: boolean
  onSelect: (v: BookingType) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      className={`rounded-xl border p-3 text-left transition ${
        active ? "border-brand bg-brand/10" : "border-border bg-surface-2 hover:border-brand/40"
      }`}
    >
      <span className="block text-sm font-medium">{title}</span>
      <span className="block text-xs text-muted">{desc}</span>
    </button>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className={strong ? "font-medium" : "text-muted"}>{label}</span>
      <span className={strong ? "font-semibold text-brand" : ""}>{value}</span>
    </div>
  )
}
