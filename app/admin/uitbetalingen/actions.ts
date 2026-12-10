"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { getProfile } from "@/lib/auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { logAudit } from "@/lib/audit"

// Handmatige uitbetaling markeren. De admin heeft het bedrag zelf overgemaakt
// naar het IBAN van de DJ; hier leggen we vast dat het gebeurd is. Dit vervangt
// tijdelijk de Mollie-route (lib/payouts.ts) tot Delayed Routing live staat.
export async function markeerUitbetaald(formData: FormData) {
  const profile = await getProfile()
  if (!profile || profile.role !== "admin") redirect("/admin/login")

  const payoutId = String(formData.get("payout_id") ?? "").trim()
  if (!payoutId) redirect("/admin/uitbetalingen")

  const admin = createAdminClient()

  // Atomisch: alleen een nog openstaande (scheduled) payout mag naar paid. Zo kan
  // dezelfde uitbetaling niet twee keer gemarkeerd worden.
  const { data: upd } = await admin
    .from("payouts")
    .update({
      status: "paid",
      paid_at: new Date().toISOString(),
      payout_method: "manual",
    })
    .eq("id", payoutId)
    .eq("status", "scheduled")
    .select("id, booking_id, artist_id, amount")

  if (!upd || upd.length === 0) {
    redirect("/admin/uitbetalingen?done=already")
  }
  const row = upd[0]

  // De boeking afronden, net als de Mollie-route doet: paid -> completed.
  if (row.booking_id) {
    await admin
      .from("bookings")
      .update({ status: "completed" })
      .eq("id", row.booking_id)
      .eq("status", "paid")
  }

  await logAudit({
    actorId: profile.id,
    action: "payout.manual_paid",
    targetType: "booking",
    targetId: row.booking_id ?? row.id,
    metadata: { amount: row.amount, artist_id: row.artist_id, method: "manual" },
  })

  revalidatePath("/admin/uitbetalingen")
  redirect("/admin/uitbetalingen?done=ok")
}
