"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useT } from "@/components/i18n-provider"

type Media = { id: string; url: string; kind: string; path: string | null }

export function MediaManager({
  artistId,
  userId,
  initial,
}: {
  artistId: string
  userId: string
  initial: Media[]
}) {
  const { t } = useT()
  const p = t.profile
  const supabase = createClient()
  const [items, setItems] = useState<Media[]>(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setBusy(true)
    setError(null)
    try {
      for (const file of Array.from(files)) {
        const kind = file.type.startsWith("video") ? "video" : "photo"
        const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_")
        const path = `${userId}/${Date.now()}-${safe}`
        const { error: upErr } = await supabase.storage
          .from("media")
          .upload(path, file, { upsert: false, contentType: file.type })
        if (upErr) {
          setError(upErr.message)
          continue
        }
        const { data: pub } = supabase.storage.from("media").getPublicUrl(path)
        const { data: row, error: insErr } = await supabase
          .from("artist_media")
          .insert({ artist_id: artistId, url: pub.publicUrl, path, kind })
          .select("id, url, kind, path")
          .single()
        if (insErr || !row) {
          setError(insErr?.message ?? p.mediaSaveFailed)
          continue
        }
        setItems((s) => [row as Media, ...s])
      }
    } finally {
      setBusy(false)
    }
  }

  async function remove(m: Media) {
    if (m.path) await supabase.storage.from("media").remove([m.path])
    await supabase.from("artist_media").delete().eq("id", m.id)
    setItems((s) => s.filter((x) => x.id !== m.id))
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="flex w-fit cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-surface-2/80 px-5 py-2.5 text-sm font-semibold shadow-[0_10px_30px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl transition hover:border-brand/50 hover:text-brand">
        <input
          type="file"
          accept="image/*,video/*"
          multiple
          disabled={busy}
          className="hidden"
          onChange={(e) => {
            onFiles(e.target.files)
            e.target.value = ""
          }}
        />
        <svg
          viewBox="0 0 16 16"
          className="h-4 w-4 flex-none text-brand"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M8 10.5V3M8 3 5 6M8 3l3 3" />
          <path d="M3 10.5v1.5a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1.5" />
        </svg>
        {busy ? p.uploading : p.mediaUpload}
      </label>
      {error && <span className="text-xs text-red-400">{error}</span>}

      {items.length > 0 && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {items.map((m) => (
            <div
              key={m.id}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-surface-2 shadow-[0_14px_34px_-24px_rgba(0,0,0,0.9)] transition hover:border-brand/40"
            >
              {m.kind === "video" ? (
                <video
                  src={m.url}
                  controls
                  className="aspect-square w-full object-cover"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={m.url}
                  alt=""
                  className="aspect-square w-full object-cover"
                />
              )}
              <button
                type="button"
                onClick={() => remove(m)}
                aria-label={p.mediaRemove}
                className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-black/55 text-base leading-none text-white backdrop-blur-md transition hover:bg-red-500/80 group-hover:opacity-100 sm:opacity-0"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
