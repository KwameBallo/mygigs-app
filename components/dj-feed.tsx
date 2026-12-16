import { deleteDjPost } from "@/app/(artist)/profile/for-you-actions"
import type { DjPost } from "@/lib/data/artists"
import { ReportBlock } from "@/components/report-block"

export type DjFeedLabels = {
  heading: string
  empty: string
  gig: string // "Optreden" / "Gig"
  remove: string // verwijderen
}

function formatDate(iso: string, locale: "nl" | "en") {
  return new Date(iso).toLocaleDateString(locale === "nl" ? "nl-NL" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

// De For You feed: eigen posts en gedeelde optredens van een DJ. Presentatie
// only; het plaatsen gebeurt via de composer, verwijderen via het formulier
// hieronder (alleen zichtbaar op het eigen profiel, manage=true).
export function DjFeed({
  posts,
  labels,
  locale,
  manage = false,
  hideHeading = false,
  canReport = false,
  reportedUserId = null,
}: {
  posts: DjPost[]
  labels: DjFeedLabels
  locale: "nl" | "en"
  manage?: boolean
  hideHeading?: boolean
  canReport?: boolean
  reportedUserId?: string | null
}) {
  if (posts.length === 0) {
    return (
      <section className={hideHeading ? "mt-4" : "mt-8"}>
        {!hideHeading && (
          <h2 className="text-xl font-semibold tracking-tight">{labels.heading}</h2>
        )}
        <p className="mt-3 text-sm text-muted">{labels.empty}</p>
      </section>
    )
  }

  return (
    <section className={hideHeading ? "mt-4" : "mt-8"}>
      {!hideHeading && (
        <h2 className="text-xl font-semibold tracking-tight">{labels.heading}</h2>
      )}
      <div className="mt-4 flex flex-col gap-4">
        {posts.map((post) => (
          <article
            key={post.id}
            className="relative rounded-2xl border border-border bg-surface p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                {post.kind === "gig" && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1 font-medium text-brand">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                      <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                    </svg>
                    {labels.gig}
                    {post.location ? ` · ${post.location}` : ""}
                    {post.event_date ? ` · ${formatDate(post.event_date, locale)}` : ""}
                  </span>
                )}
                <span>{formatDate(post.created_at, locale)}</span>
              </div>
              {manage ? (
                <form action={deleteDjPost}>
                  <input type="hidden" name="post_id" value={post.id} />
                  <button
                    type="submit"
                    aria-label={labels.remove}
                    className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted transition hover:border-red-500/50 hover:text-red-400"
                  >
                    ×
                  </button>
                </form>
              ) : (
                canReport && (
                  <ReportBlock
                    locale={locale}
                    targetType="post"
                    targetId={post.id}
                    reportedUserId={reportedUserId}
                    showBlock={false}
                  />
                )
              )}
            </div>

            {post.body && (
              <p className="mt-3 whitespace-pre-line leading-relaxed">{post.body}</p>
            )}

            {post.image_url &&
              (post.media_kind === "video" ? (
                <video
                  src={post.image_url}
                  controls
                  playsInline
                  className="mt-3 max-h-[70vh] w-full rounded-xl border border-border bg-black object-contain"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.image_url}
                  alt=""
                  className="mt-3 max-h-[70vh] w-full rounded-xl border border-border object-contain"
                />
              ))}
          </article>
        ))}
      </div>
    </section>
  )
}
