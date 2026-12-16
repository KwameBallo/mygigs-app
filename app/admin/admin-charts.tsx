"use client"

import { useId, useRef, useState } from "react"

export type MPoint = {
  bookings: number
  revenue: number
  users: number
  djs: number
}
export type YearData = { year: number; months: MPoint[] }

const METRICS = [
  { key: "bookings", labelKey: "chartBookings", euro: false },
  { key: "revenue", labelKey: "chartRevenue", euro: true },
  { key: "users", labelKey: "chartUsers", euro: false },
  { key: "djs", labelKey: "chartDjs", euro: false },
] as const

// Assen-bovengrens afronden op een net getal (1/2/5 × 10^n).
function niceMax(v: number) {
  if (v <= 0) return 1
  const pow = Math.pow(10, Math.floor(Math.log10(v)))
  const n = v / pow
  const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10
  return m * pow
}

// Vloeiende, niet-doorschietende curve (monotone cubic, Fritsch–Carlson).
function smoothPath(pts: { x: number; y: number }[]) {
  const n = pts.length
  if (n === 0) return ""
  if (n === 1) return `M${pts[0].x} ${pts[0].y}`
  const xs = pts.map((p) => p.x)
  const ys = pts.map((p) => p.y)
  const dx: number[] = []
  const slope: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx[i] = xs[i + 1] - xs[i]
    slope[i] = (ys[i + 1] - ys[i]) / dx[i]
  }
  const tan: number[] = new Array(n)
  tan[0] = slope[0]
  tan[n - 1] = slope[n - 2]
  for (let i = 1; i < n - 1; i++) {
    tan[i] = slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2
  }
  for (let i = 0; i < n - 1; i++) {
    if (slope[i] === 0) {
      tan[i] = 0
      tan[i + 1] = 0
    } else {
      const a = tan[i] / slope[i]
      const b = tan[i + 1] / slope[i]
      const s = a * a + b * b
      if (s > 9) {
        const tau = 3 / Math.sqrt(s)
        tan[i] = tau * a * slope[i]
        tan[i + 1] = tau * b * slope[i]
      }
    }
  }
  let d = `M${xs[0].toFixed(2)} ${ys[0].toFixed(2)}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i]
    const x1 = xs[i] + h / 3
    const y1 = ys[i] + (tan[i] * h) / 3
    const x2 = xs[i + 1] - h / 3
    const y2 = ys[i + 1] - (tan[i + 1] * h) / 3
    d += ` C${x1.toFixed(2)} ${y1.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)} ${xs[i + 1].toFixed(2)} ${ys[i + 1].toFixed(2)}`
  }
  return d
}

const W = 360
const H = 168
const PAD_L = 40
const PAD_R = 14
const PAD_T = 16
const PAD_B = 26
const PLOT_W = W - PAD_L - PAD_R
const PLOT_H = H - PAD_T - PAD_B
const BASE_Y = PAD_T + PLOT_H
const TICKS = [0, 0.5, 1]

export function AdminCharts({
  data,
  locale,
  t,
}: {
  data: YearData[]
  locale: "nl" | "en"
  t: Record<string, string>
}) {
  const dateLocale = locale === "nl" ? "nl-NL" : "en-GB"
  const [year, setYear] = useState(() =>
    data.length ? data[data.length - 1].year : 0,
  )
  const [compareYear, setCompareYear] = useState<number | null>(() =>
    data.length >= 2 ? data[data.length - 2].year : null,
  )

  if (data.length === 0) {
    return <p className="text-sm text-muted">{t.chartNoData}</p>
  }

  const current = data.find((d) => d.year === year) ?? data[data.length - 1]
  const compareData =
    compareYear != null && compareYear !== current.year
      ? (data.find((d) => d.year === compareYear) ?? null)
      : null

  const monthLabels = Array.from({ length: 12 }, (_, i) =>
    new Date(2020, i, 1).toLocaleDateString(dateLocale, { month: "short" }),
  )
  const euro = (n: number) =>
    n.toLocaleString(dateLocale, {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    })
  const fmt = (n: number, isEuro: boolean) =>
    isEuro ? euro(n) : n.toLocaleString(dateLocale)

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-border bg-surface-2 p-0.5">
          {data.map((d) => (
            <button
              key={d.year}
              type="button"
              onClick={() => setYear(d.year)}
              className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                d.year === current.year
                  ? "bg-brand text-black"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {d.year}
            </button>
          ))}
        </div>
        {data.length >= 2 && (
          <label className="flex items-center gap-2 text-sm text-muted">
            {t.chartCompare}
            <select
              value={compareYear ?? ""}
              onChange={(e) =>
                setCompareYear(e.target.value ? Number(e.target.value) : null)
              }
              className="input h-8 w-auto"
            >
              <option value="">{t.chartCompareNone}</option>
              {data
                .filter((d) => d.year !== current.year)
                .map((d) => (
                  <option key={d.year} value={d.year}>
                    {d.year}
                  </option>
                ))}
            </select>
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {METRICS.map((m) => (
          <MetricChart
            key={m.key}
            curVals={current.months.map((mo) => mo[m.key])}
            cmpVals={compareData ? compareData.months.map((mo) => mo[m.key]) : null}
            curYear={current.year}
            cmpYear={compareData?.year ?? null}
            label={t[m.labelKey]}
            euro={m.euro}
            monthLabels={monthLabels}
            dateLocale={dateLocale}
            fmt={fmt}
            t={t}
          />
        ))}
      </div>
    </div>
  )
}

function MetricChart({
  curVals,
  cmpVals,
  curYear,
  cmpYear,
  label,
  euro,
  monthLabels,
  dateLocale,
  fmt,
  t,
}: {
  curVals: number[]
  cmpVals: number[] | null
  curYear: number
  cmpYear: number | null
  label: string
  euro: boolean
  monthLabels: string[]
  dateLocale: string
  fmt: (n: number, isEuro: boolean) => string
  t: Record<string, string>
}) {
  const gid = useId().replace(/:/g, "")
  const svgRef = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<number | null>(null)

  const total = curVals.reduce((s, v) => s + v, 0)
  const cmpTotal = cmpVals ? cmpVals.reduce((s, v) => s + v, 0) : null
  const growth =
    cmpTotal && cmpTotal > 0
      ? Math.round(((total - cmpTotal) / cmpTotal) * 100)
      : null

  const nm = niceMax(Math.max(1, ...curVals, ...(cmpVals ?? [])))
  const xAt = (i: number) => PAD_L + (i / 11) * PLOT_W
  const yAt = (v: number) => PAD_T + PLOT_H - (v / nm) * PLOT_H

  const curPts = curVals.map((v, i) => ({ x: xAt(i), y: yAt(v) }))
  const cmpPts = cmpVals ? cmpVals.map((v, i) => ({ x: xAt(i), y: yAt(v) })) : null
  const line = smoothPath(curPts)
  const area = `${line} L${xAt(11).toFixed(2)} ${BASE_Y} L${xAt(0).toFixed(2)} ${BASE_Y} Z`

  const axisFmt = (v: number) => {
    const num =
      v >= 1000
        ? (v / 1000).toLocaleString(dateLocale, { maximumFractionDigits: 1 }) +
          "k"
        : String(Math.round(v))
    return euro ? "€" + num : num
  }

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    const i = Math.round(((px - PAD_L) / PLOT_W) * 11)
    setHover(Math.max(0, Math.min(11, i)))
  }

  const hx = hover != null ? xAt(hover) : 0
  const tipW = 112
  const tipX = Math.max(PAD_L, Math.min(W - PAD_R - tipW, hx - tipW / 2))

  return (
    <div className="rounded-2xl border border-border bg-surface-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
            {label}
          </p>
          <p className="mt-1 font-display text-2xl font-extrabold tracking-tight">
            {fmt(total, euro)}
          </p>
          <p className="text-xs text-muted">
            {t.chartYearTotal} {curYear}
          </p>
        </div>
        {growth !== null && cmpYear != null && (
          <span
            className={`flex-none rounded-full px-2.5 py-1 text-xs font-semibold ${
              growth >= 0
                ? "bg-[rgba(40,180,110,.14)] text-[#8ef0b8]"
                : "bg-[rgba(255,80,80,.14)] text-[#ff9a9a]"
            }`}
          >
            {growth >= 0 ? "▲" : "▼"} {Math.abs(growth)}%
          </span>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        preserveAspectRatio="xMidYMid meet"
        style={{ height: "auto", display: "block", touchAction: "none" }}
        className="mt-3"
        role="img"
        aria-label={`${label} ${curYear}`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--brand)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Rasterlijnen + y-labels */}
        {TICKS.map((f, ti) => {
          const gy = PAD_T + PLOT_H * (1 - f)
          return (
            <g key={ti}>
              <line
                x1={PAD_L}
                y1={gy}
                x2={PAD_L + PLOT_W}
                y2={gy}
                stroke="var(--border)"
                strokeWidth={1}
                strokeDasharray={f === 0 ? undefined : "2 4"}
                opacity={f === 0 ? 0.9 : 0.5}
              />
              <text
                x={PAD_L - 8}
                y={gy + 3}
                textAnchor="end"
                fontSize={9}
                fill="var(--muted)"
              >
                {axisFmt(nm * f)}
              </text>
            </g>
          )
        })}

        {/* Maandlabels */}
        {monthLabels.map((ml, i) => (
          <text
            key={i}
            x={xAt(i)}
            y={H - 8}
            textAnchor="middle"
            fontSize={9}
            fill="var(--muted)"
            opacity={hover === i ? 1 : 0.65}
          >
            {ml.slice(0, 1)}
          </text>
        ))}

        {/* Vergelijkingsjaar: gestippelde lijn, geen vulling */}
        {cmpPts && (
          <path
            d={smoothPath(cmpPts)}
            fill="none"
            stroke="var(--muted)"
            strokeWidth={1.75}
            strokeDasharray="4 4"
            strokeLinejoin="round"
            strokeLinecap="round"
            opacity={0.8}
          />
        )}

        {/* Huidig jaar: vlak + lijn */}
        <path d={area} fill={`url(#fill-${gid})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--brand)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Hover: geleider, punten en tooltip */}
        {hover != null && (
          <g>
            <line
              x1={hx}
              y1={PAD_T}
              x2={hx}
              y2={BASE_Y}
              stroke="var(--brand)"
              strokeWidth={1}
              opacity={0.4}
            />
            {cmpPts && (
              <circle
                cx={hx}
                cy={cmpPts[hover].y}
                r={3}
                fill="var(--surface-2)"
                stroke="var(--muted)"
                strokeWidth={1.5}
              />
            )}
            <circle
              cx={hx}
              cy={curPts[hover].y}
              r={4}
              fill="var(--brand)"
              stroke="var(--surface-2)"
              strokeWidth={2}
            />
            <g transform={`translate(${tipX} ${PAD_T - 2})`}>
              <rect
                width={tipW}
                height={cmpPts ? 44 : 30}
                rx={8}
                fill="var(--surface)"
                stroke="var(--border)"
              />
              <text x={9} y={14} fontSize={9} fill="var(--muted)">
                {monthLabels[hover]}
              </text>
              <text
                x={9}
                y={26}
                fontSize={11}
                fontWeight={600}
                fill="var(--foreground)"
              >
                {curYear}: {fmt(curVals[hover], euro)}
              </text>
              {cmpPts && cmpVals && (
                <text x={9} y={39} fontSize={10} fill="var(--muted)">
                  {cmpYear}: {fmt(cmpVals[hover], euro)}
                </text>
              )}
            </g>
          </g>
        )}
      </svg>

      {cmpPts && (
        <div className="mt-1 flex items-center gap-4 text-[10px] text-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-[3px] w-4 rounded-full bg-brand" />
            {curYear}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0 w-4 border-t-2 border-dashed border-muted" />
            {cmpYear}
          </span>
        </div>
      )}
    </div>
  )
}
