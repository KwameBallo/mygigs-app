import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { apnsReady, sendApnsDebug } from "@/lib/apns"

export const dynamic = "force-dynamic"

// TIJDELIJK: stuurt een proefmelding naar elk geregistreerd iOS-token en geeft
// de RUWE APNs-status terug, zodat we zonder Vercel-logs zien wat Apple zegt.
export async function GET() {
  const admin = createAdminClient()
  const { data } = await admin
    .from("device_push_tokens")
    .select("id, token, platform")
    .eq("platform", "ios")
  const tokens = data ?? []
  if (tokens.length === 0) {
    return NextResponse.json({ ok: false, reason: "geen apparaat" })
  }
  const resultaten = []
  for (const t of tokens as Array<{ id: string; token: string }>) {
    const r = await sendApnsDebug(t.token, {
      title: "MyGigs werkt",
      body: "Proefmelding: als je dit ziet, komen pushberichten binnen.",
      url: "/",
    })
    resultaten.push({ tokenPrefix: t.token.slice(0, 8), ...r })
  }
  return NextResponse.json({ ok: true, apnsReady: apnsReady(), resultaten })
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
