import { NextResponse, type NextRequest } from "next/server"
import { createAdminClient } from "@/lib/supabase/admin"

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
