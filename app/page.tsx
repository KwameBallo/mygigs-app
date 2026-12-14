import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

// De root (/) is auth-bewust, zodat "Beginscherm" (href "/") en het openen van
// de app niet altijd op de loginpagina uitkomen:
//  - ingelogd  -> eigen startscherm (DJ: /dashboard, boeker: /discover)
//  - niet ingelogd -> /login
// Zo hoeft een ingelogde gebruiker niet opnieuw in te loggen als hij op
// Beginscherm drukt.
export default async function RootPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle()

  const role = profile?.role
  redirect(role === "artist" || role === "both" ? "/dashboard" : "/discover")
}
