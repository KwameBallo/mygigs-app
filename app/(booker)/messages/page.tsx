import Link from "next/link"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getI18n } from "@/lib/i18n"
import { getConversations } from "@/lib/data/messages"

function timeAgo(iso: string, now: string, hourUnit: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.round(diff / 60000)
  if (min < 1) return now
  if (min < 60) return `${min}m`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr}${hourUnit}`
  const d = Math.round(hr / 24)
  return `${d}d`
}

export default async function MessagesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login?next=/messages")

  const { t } = await getI18n()
  const m = t.messages
  const conversations = await getConversations(user.id)

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-10">
      <h1 className="font-display text-[28px] font-extrabold tracking-tight sm:text-3xl">
        {m.title}
      </h1>

      {conversations.length === 0 ? (
        <div className="mt-10 rounded-[26px] border border-dashed border-border bg-surface p-12 text-center">
          <p className="font-display text-lg font-extrabold tracking-tight">
            {m.emptyTitle}
          </p>
          <p className="mt-2 text-sm text-muted">{m.emptyBody}</p>
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-2">
          {conversations.map((c) => {
            const iAmArtist = c.booker_id !== user.id
            const name = iAmArtist
              ? (c.booker?.full_name ?? m.fallbackBooker)
              : (c.artist?.stage_name ?? m.fallbackDj)
            const initials = name
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()
            return (
              <Link
                key={c.id}
                href={`/messages/${c.id}`}
                className="flex items-center gap-3 rounded-[22px] border border-white/10 bg-surface p-4 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.9)] transition hover:border-brand/40"
              >
                <div className="flex h-12 w-12 flex-none items-center justify-center overflow-hidden rounded-2xl bg-surface-2 text-sm font-semibold text-muted">
                  {!iAmArtist && c.artist?.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={c.artist.avatar_url}
                      alt={name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-semibold">{name}</h3>
                    {c.lastMessage && (
                      <span className="flex-none text-xs text-muted">
                        {timeAgo(c.lastMessage.created_at, m.timeNow, m.timeHour)}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-muted">
                    {c.lastMessage?.body ?? m.noMessages}
                  </p>
                </div>
                {c.unread > 0 && (
                  <span className="flex h-5 min-w-5 flex-none items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-semibold text-black">
                    {c.unread}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </main>
  )
}
