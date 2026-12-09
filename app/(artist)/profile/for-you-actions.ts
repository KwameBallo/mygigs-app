"use server"

import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

// =============================================================
// For You page: de eigen feed van een DJ. Vrije posts (tekst + foto) en het
// delen van een optreden als update. Een gig-update is PII-veilig: alleen stad
// en datum, nooit de naam of het adres van de klant (AVG).
//
// Schrijven gebeurt met de gewone client; de RLS-policy (0053) borgt dat alleen
// de eigenaar-DJ onder zijn eigen artiest-id plaatst en verwijdert.
// =============================================================

const MAX_BODY = 1000

// Controleert dat een opgegeven foto echt een eigen upload uit onze Storage is,
// in de map van deze gebruiker. Geen externe URL's (hotlinking/tracking). SEC #7.
function eigenFoto(userId: string, url: string | null, path: string | null) {
  if (!url || !path) return { url: null as string | null, path: null as string | null }
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "")
  if (!base) return { url: null, path: null }
  const okUrl = url.startsWith(`${base}/storage/`) && url.includes(`/media/${userId}/`)
  const okPath = path.startsWith(`${userId}/`)
  if (!okUrl || !okPath) return { url: null, path: null }
  return { url, path }
}

async function eigenArtist() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data: artist } = await supabase
    .from("artists")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle()
  if (!artist) return null
  return { supabase, userId: user.id, artistId: artist.id }
}

// Een vrije post plaatsen: tekst, optioneel een foto. Minstens een van beide.
export async function createDjPost(formData: FormData) {
  const ctx = await eigenArtist()
  if (!ctx) return
  const { supabase, userId, artistId } = ctx

  const body = String(formData.get("body") ?? "").trim().slice(0, MAX_BODY)
  const foto = eigenFoto(
    userId,
    String(formData.get("image_url") ?? "") || null,
    String(formData.get("image_path") ?? "") || null,
  )
  if (!body && !foto.url) return

  const mediaKind = String(formData.get("media_kind") ?? "photo") === "video" ? "video" : "photo"

  await supabase.from("dj_posts").insert({
    artist_id: artistId,
    author_id: userId,
    kind: "post",
    body: body || null,
    image_url: foto.url,
    image_path: foto.path,
    media_kind: foto.url ? mediaKind : "photo",
  })

  revalidatePath("/profile")
  revalidatePath(`/artists/${artistId}`)
}

// Een optreden delen als update. We halen alleen stad en datum uit de boeking,
// geen klantgegevens. De DJ kan er een eigen tekst bij schrijven.
export async function shareGigAsPost(formData: FormData) {
  const ctx = await eigenArtist()
  if (!ctx) return
  const { supabase, userId, artistId } = ctx

  const bookingId = String(formData.get("booking_id") ?? "")
  if (!bookingId) return

  // Alleen een eigen boeking, en alleen een die daadwerkelijk doorgaat.
  const { data: bk } = await supabase
    .from("bookings")
    .select("id, city, event_date, status")
    .eq("id", bookingId)
    .eq("artist_id", artistId)
    .maybeSingle()
  if (!bk) return
  if (!["accepted", "paid", "completed"].includes(bk.status)) return

  const body = String(formData.get("body") ?? "").trim().slice(0, MAX_BODY)

  await supabase.from("dj_posts").insert({
    artist_id: artistId,
    author_id: userId,
    kind: "gig",
    body: body || null,
    booking_id: bk.id,
    location: bk.city ?? null,
    event_date: bk.event_date,
  })

  revalidatePath("/profile")
  revalidatePath(`/artists/${artistId}`)
}

// Een eigen post verwijderen (en de bijbehorende foto uit Storage).
export async function deleteDjPost(formData: FormData) {
  const ctx = await eigenArtist()
  if (!ctx) return
  const { supabase, userId, artistId } = ctx

  const postId = String(formData.get("post_id") ?? "")
  if (!postId) return

  const { data: post } = await supabase
    .from("dj_posts")
    .select("id, image_path, author_id")
    .eq("id", postId)
    .eq("author_id", userId)
    .maybeSingle()
  if (!post) return

  if (post.image_path) {
    await supabase.storage.from("media").remove([post.image_path])
  }
  await supabase.from("dj_posts").delete().eq("id", postId).eq("author_id", userId)

  revalidatePath("/profile")
  revalidatePath(`/artists/${artistId}`)
}
