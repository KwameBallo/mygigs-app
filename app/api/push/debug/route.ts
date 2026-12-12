import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { sendPushToUser } from "@/lib/push"

export const dynamic = "force-dynamic"

// TIJDELIJK: stuurt een proefmelding naar de eigenaar van het meest recent
// geregistreerde apparaat. Alleen om de keten te bewijzen; gaat met de rest weg.
export async function GET() {
  const admin = createAdminClient()
  const { data } = await admin
    .from("device_push_tokens")
    .select("user_id, platform, created_at")
    .order("created_at", { ascending: false })
    .limit(1)
  const target = data?.[0]
  if (!target?.user_id) {
    return NextResponse.json({ ok: false, reason: "geen apparaat" })
  }
  await sendPushToUser(target.user_id, {
    title: "MyGigs werkt",
    body: "Proefmelding: als je dit ziet, komen pushberichten binnen.",
    url: "/",
    tag: "proef",
  })
  return NextResponse.json({ ok: true, naar: target.user_id })
}

// TIJDELIJK diagnose-endpoint voor native push-registratie. De client stuurt hier
// stap-markers heen zodat we in push_debug zien hoe ver de registratie komt.
// Geen auth nodig: dit is bewust tijdelijk en bevat geen gevoelige data.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  const stage =
    typeof body?.stage === "string" ? body.stage.slice(0, 40) : "?"
  const detail =
    typeof body?.detail === "string" ? body.detail.slice(0, 200) : ""
  try {
    const admin = createAdminClient()
    await admin
      .from("push_debug" as never)
      .insert({ stage: `client:${stage}`, detail } as never)
  } catch {}
  return NextResponse.json({ ok: true })
}
