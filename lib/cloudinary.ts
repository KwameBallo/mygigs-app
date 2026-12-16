import crypto from "node:crypto"

// =============================================================
// Cloudinary voor video. iPhone-opnames zijn vaak HEVC (H.265) en spelen niet
// af in Chrome of op Android-web. We uploaden de originele video getekend
// rechtstreeks naar Cloudinary en leveren hem af als .mp4 (H.264), zodat hij
// overal speelt. Foto's blijven in Supabase Storage.
//
// Alleen de API Secret is geheim en blijft server-side. Cloud name en API key
// gaan sowieso mee in de upload vanaf de browser.
// =============================================================

const CLOUD = process.env.CLOUDINARY_CLOUD_NAME ?? ""
const KEY = process.env.CLOUDINARY_API_KEY ?? ""
const SECRET = process.env.CLOUDINARY_API_SECRET ?? ""

export function cloudinaryConfigured(): boolean {
  return Boolean(CLOUD && KEY && SECRET)
}

export type UploadSignature = {
  cloudName: string
  apiKey: string
  timestamp: number
  folder: string
  eager: string
  signature: string
}

// De omzetting die we willen: mp4 (H.264) met automatische kwaliteit. Zelfde
// transformatie als de afspeel-URL, zodat de eager-versie meteen die URL vult.
const EAGER = "q_auto/mp4"

// Tekent een signed upload. We tekenen eager + folder + timestamp, dus de
// browser moet exact die meesturen (plus api_key, signature en het bestand).
// Door de folder vast te zetten op de map van deze gebruiker kan niemand onder
// een andere map uploaden. Door eager te sturen zet Cloudinary de video al bij
// het uploaden om naar mp4/H.264, zodat de eerste weergave (vooral op iOS, dat
// byte-ranges eist) niet op een nog-genererende stream valt.
export function signUpload(folder: string): UploadSignature {
  const timestamp = Math.floor(Date.now() / 1000)
  // Params alfabetisch gesorteerd tekenen: eager, folder, timestamp.
  const toSign = `eager=${EAGER}&folder=${folder}&timestamp=${timestamp}`
  const signature = crypto
    .createHash("sha1")
    .update(toSign + SECRET)
    .digest("hex")
  return { cloudName: CLOUD, apiKey: KEY, timestamp, folder, eager: EAGER, signature }
}

// De afspeel-URL: forceer .mp4 met automatische kwaliteit. Een HEVC-bron wordt
// bij het eerste opvragen omgezet naar H.264 en daarna door het CDN gecachet.
export function videoDeliveryUrl(publicId: string): string {
  return `https://res.cloudinary.com/${CLOUD}/video/upload/q_auto/${publicId}.mp4`
}

// Controleert dat een video-verwijzing in onze cloud en in de map van deze
// gebruiker staat, en geeft dan de afspeel-URL terug. Spiegelt de
// eigendomscheck op Storage (SEC #7). De browser mag geen willekeurige URL
// opgeven: we bouwen de afspeel-URL zelf uit het public_id.
export function eigenCloudinaryVideo(userId: string, publicId: string | null): string | null {
  if (!publicId || !CLOUD) return null
  const prefix = `djposts/${userId}/`
  if (!publicId.startsWith(prefix)) return null
  if (publicId.includes("://") || publicId.includes("..")) return null
  return videoDeliveryUrl(publicId)
}

// Verwijdert een video uit Cloudinary (getekende admin-call). Faalt stil: een
// post verwijderen mag niet blokkeren op een opruimfout.
export async function destroyCloudinaryVideo(publicId: string): Promise<void> {
  if (!cloudinaryConfigured()) return
  const timestamp = Math.floor(Date.now() / 1000)
  const toSign = `public_id=${publicId}&timestamp=${timestamp}`
  const signature = crypto
    .createHash("sha1")
    .update(toSign + SECRET)
    .digest("hex")
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: KEY,
    signature,
  })
  try {
    await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/video/destroy`, {
      method: "POST",
      body,
    })
  } catch {
    // opruimen is niet kritiek
  }
}
