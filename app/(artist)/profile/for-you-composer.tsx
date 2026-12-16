"use client"

import { useRef, useState, useTransition } from "react"
import { createClient } from "@/lib/supabase/client"
import { useT } from "@/components/i18n-provider"
import { createDjPost, shareGigAsPost, signVideoUpload } from "./for-you-actions"

export type ShareableGig = { id: string; label: string }

export function ForYouComposer({
  userId,
  gigs,
}: {
  userId: string
  gigs: ShareableGig[]
}) {
  const { t } = useT()
  const p = t.profile
  const supabase = createClient()

  const [tab, setTab] = useState<"post" | "gig">("post")
  const [body, setBody] = useState("")
  const [gigBody, setGigBody] = useState("")
  const [gigId, setGigId] = useState("")
  const [image, setImage] = useState<{ url: string; path: string; kind: "photo" | "video" } | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const fileRef = useRef<HTMLInputElement>(null)

  async function onFile(file: File | undefined) {
    if (!file) return
    const kind: "photo" | "video" = file.type.startsWith("video") ? "video" : "photo"
    const maxBytes = kind === "video" ? 50 * 1024 * 1024 : 10 * 1024 * 1024
    if (file.size > maxBytes) {
      setError(p.forYouTooLarge)
      return
    }
    setUploading(true)
    setError(null)
    try {
      if (kind === "video") {
        // Getekende upload rechtstreeks naar Cloudinary. Afspelen gebeurt als
        // .mp4 (H.264), zodat ook iPhone-opnames (HEVC) overal spelen.
        const sig = await signVideoUpload()
        if (!sig) {
          setError(p.forYouUploadFailed)
          return
        }
        const form = new FormData()
        form.append("file", file)
        form.append("api_key", sig.apiKey)
        form.append("timestamp", String(sig.timestamp))
        form.append("folder", sig.folder)
        form.append("eager", sig.eager)
        form.append("signature", sig.signature)
        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${sig.cloudName}/video/upload`,
          { method: "POST", body: form },
        )
        if (!res.ok) {
          setError(p.forYouUploadFailed)
          return
        }
        const data = (await res.json()) as { public_id?: string }
        if (!data.public_id) {
          setError(p.forYouUploadFailed)
          return
        }
        const previewUrl = `https://res.cloudinary.com/${sig.cloudName}/video/upload/q_auto/${data.public_id}.mp4`
        setImage({ url: previewUrl, path: data.public_id, kind: "video" })
        return
      }

      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_")
      const path = `${userId}/${Date.now()}-${safe}`
      const { error: upErr } = await supabase.storage
        .from("media")
        .upload(path, file, { upsert: false, contentType: file.type })
      if (upErr) {
        setError(p.forYouUploadFailed)
        return
      }
      const { data: pub } = supabase.storage.from("media").getPublicUrl(path)
      setImage({ url: pub.publicUrl, path, kind })
    } finally {
      setUploading(false)
    }
  }

  function submitPost() {
    if (!body.trim() && !image) return
    const fd = new FormData()
    fd.set("body", body)
    if (image) {
      fd.set("media_kind", image.kind)
      if (image.kind === "video") {
        fd.set("video_public_id", image.path)
      } else {
        fd.set("image_url", image.url)
        fd.set("image_path", image.path)
      }
    }
    startTransition(async () => {
      await createDjPost(fd)
      setBody("")
      setImage(null)
      if (fileRef.current) fileRef.current.value = ""
    })
  }

  function submitGig() {
    if (!gigId) return
    const fd = new FormData()
    fd.set("booking_id", gigId)
    fd.set("body", gigBody)
    startTransition(async () => {
      await shareGigAsPost(fd)
      setGigBody("")
      setGigId("")
    })
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab("post")}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            tab === "post"
              ? "bg-brand text-black"
              : "border border-border text-muted hover:text-foreground"
          }`}
        >
          {p.forYouTabPost}
        </button>
        <button
          type="button"
          onClick={() => setTab("gig")}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            tab === "gig"
              ? "bg-brand text-black"
              : "border border-border text-muted hover:text-foreground"
          }`}
        >
          {p.forYouTabGig}
        </button>
      </div>

      {tab === "post" ? (
        <div className="mt-3 flex flex-col gap-3">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={p.forYouPlaceholder}
            rows={3}
            maxLength={1000}
            className="w-full resize-none rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:border-brand/50"
          />
          {image &&
            (image.kind === "video" ? (
              <video
                src={image.url}
                controls
                className="max-h-64 w-full rounded-xl border border-border bg-black object-contain"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image.url}
                alt=""
                className="max-h-64 w-full rounded-xl border border-border object-contain"
              />
            ))}
          <div className="flex items-center justify-between gap-3">
            <label className="flex w-fit cursor-pointer items-center gap-2 rounded-full border border-border bg-surface-2 px-4 py-2 text-sm font-medium transition hover:border-brand/50 hover:text-brand">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/quicktime,video/webm"
                className="hidden"
                disabled={uploading || pending}
                onChange={(e) => onFile(e.target.files?.[0])}
              />
              {uploading ? p.uploading : p.forYouMedia}
            </label>
            <button
              type="button"
              onClick={submitPost}
              disabled={pending || uploading || (!body.trim() && !image)}
              className="rounded-full bg-brand px-5 py-2 text-sm font-medium text-black transition hover:bg-brand-strong disabled:opacity-50"
            >
              {pending ? p.forYouPosting : p.forYouPost}
            </button>
          </div>
          <details className="rounded-xl border border-border bg-surface-2/60 px-3 py-2">
            <summary className="cursor-pointer text-xs font-medium text-muted transition hover:text-foreground">
              {p.forYouRulesToggle}
            </summary>
            <div className="mt-2 flex flex-col gap-1.5 text-xs text-muted">
              <p>{p.forYouRulesWhatYes}</p>
              <p>{p.forYouRulesWhatNo}</p>
              <p>{p.forYouRulesCheck}</p>
            </div>
          </details>
        </div>
      ) : (
        <div className="mt-3 flex flex-col gap-3">
          {gigs.length === 0 ? (
            <p className="text-sm text-muted">{p.forYouNoGigs}</p>
          ) : (
            <>
              <select
                value={gigId}
                onChange={(e) => setGigId(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:border-brand/50"
              >
                <option value="">{p.forYouPickGig}</option>
                {gigs.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
              <textarea
                value={gigBody}
                onChange={(e) => setGigBody(e.target.value)}
                placeholder={p.forYouGigCaption}
                rows={2}
                maxLength={1000}
                className="w-full resize-none rounded-xl border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:border-brand/50"
              />
              <button
                type="button"
                onClick={submitGig}
                disabled={pending || !gigId}
                className="w-fit rounded-full bg-brand px-5 py-2 text-sm font-medium text-black transition hover:bg-brand-strong disabled:opacity-50"
              >
                {pending ? p.forYouPosting : p.forYouShareGig}
              </button>
            </>
          )}
        </div>
      )}

      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  )
}
