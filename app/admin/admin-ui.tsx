import type { ReactNode } from "react"

// Gedeelde presentatiecomponenten voor het beheer. Geen client-interactie, dus
// gewoon server-renderbaar. Zo zien alle beheerschermen er hetzelfde uit.

export function Panel({
  title,
  action,
  children,
  className = "",
}: {
  title?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={`rounded-2xl border border-border bg-surface p-4 sm:p-5 ${className}`}
    >
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-sm font-medium text-muted">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

export function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-3.5">
      <p className="text-[11px] text-muted">{label}</p>
      <p className="mt-1.5 font-display text-xl font-bold tracking-tight">
        {value}
      </p>
    </div>
  )
}

const AV_COLORS = [
  "#ffb86b",
  "#8be0f0",
  "#c7b3ff",
  "#9be6a8",
  "#f0a6c8",
  "#ffd27a",
  "#8fb8ff",
]

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function colorFor(seed: string) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0
  return AV_COLORS[h % AV_COLORS.length]
}

// Avatar: toont de echte foto als die er is, anders initialen op een vaste kleur.
export function Avatar({
  name,
  src,
  size = 30,
}: {
  name: string
  src?: string | null
  size?: number
}) {
  const dim = { width: size, height: size }
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt=""
        style={dim}
        className="flex-none rounded-full object-cover"
      />
    )
  }
  return (
    <span
      style={{ ...dim, background: colorFor(name), fontSize: size * 0.38 }}
      className="flex flex-none items-center justify-center rounded-full font-bold text-black"
    >
      {initials(name)}
    </span>
  )
}

export function NameCell({
  name,
  src,
  sub,
  size = 30,
}: {
  name: string
  src?: string | null
  sub?: string | null
  size?: number
}) {
  return (
    <span className="flex items-center gap-2.5">
      <Avatar name={name} src={src} size={size} />
      <span className="min-w-0">
        <span className="block truncate">{name}</span>
        {sub && <span className="block truncate text-xs text-muted">{sub}</span>}
      </span>
    </span>
  )
}

const PILL_TONE: Record<string, string> = {
  neutral: "bg-surface-2 text-muted",
  ok: "bg-[rgba(40,180,110,.12)] text-[#8ef0b8]",
  warn: "bg-[rgba(255,180,40,.12)] text-[#ffd27a]",
  bad: "bg-[rgba(255,80,80,.12)] text-[#ff9a9a]",
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode
  tone?: "neutral" | "ok" | "warn" | "bad"
}) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs ${PILL_TONE[tone]}`}
    >
      {children}
    </span>
  )
}

export function Table({
  head,
  rows,
  empty,
}: {
  head: ReactNode[]
  rows: ReactNode[][]
  empty: string
}) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted">{empty}</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="text-xs text-muted">
            {head.map((h, i) => (
              <th key={i} className="py-2 pr-4 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border">
              {r.map((c, j) => (
                <td key={j} className="py-2.5 pr-4 align-middle">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
