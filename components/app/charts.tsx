"use client"

import { useId } from "react"

const PALETTE = [
  "oklch(0.7 0.13 250)",
  "oklch(0.8 0.13 168)",
  "oklch(0.87 0.08 88)",
  "oklch(0.66 0.1 300)",
  "oklch(0.72 0.14 205)",
  "oklch(0.75 0.12 30)",
  "oklch(0.7 0.1 140)",
  "oklch(0.68 0.11 330)",
]

export function chartColor(i: number) {
  return PALETTE[i % PALETTE.length]
}

/* --------------------------------- Donut --------------------------------- */

export function DonutChart({
  data,
  size = 180,
  thickness = 22,
  centerLabel,
  centerValue,
}: {
  data: { label: string; percent: number }[]
  size?: number
  thickness?: number
  centerLabel?: string
  centerValue?: string
}) {
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  let offset = 0
  const segments = data.filter((d) => d.percent > 0)

  return (
    <div className="flex items-center gap-6">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="oklch(0.99 0 0 / 0.06)" strokeWidth={thickness} />
          {segments.map((d, i) => {
            const len = (d.percent / 100) * c
            const seg = (
              <circle
                key={d.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={chartColor(i)}
                strokeWidth={thickness}
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
                style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.16,1,0.3,1)" }}
              />
            )
            offset += len
            return seg
          })}
        </svg>
        {(centerLabel || centerValue) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {centerValue && <span className="font-display text-xl font-semibold text-foreground">{centerValue}</span>}
            {centerLabel && <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{centerLabel}</span>}
          </div>
        )}
      </div>
      <ul className="flex min-w-0 flex-1 flex-col gap-2">
        {segments.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2.5 text-sm">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: chartColor(i) }} />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{d.label}</span>
            <span className="font-mono text-foreground">{d.percent.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ------------------------------- Sparkline ------------------------------- */

export function Sparkline({
  data,
  width = 120,
  height = 36,
  positive,
}: {
  data: number[]
  width?: number
  height?: number
  positive?: boolean
}) {
  const id = useId()
  if (data.length < 2) return <div style={{ width, height }} />
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 4) - 2
    return [x, y] as const
  })
  const up = positive ?? data[data.length - 1] >= data[0]
  const stroke = up ? "var(--pos)" : "var(--neg)"
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")
  const area = `${line} L${width},${height} L0,${height} Z`
  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#spark-${id})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

/* ------------------------------ Area line -------------------------------- */

export function AreaChart({
  data,
  height = 220,
  positive,
}: {
  data: number[]
  height?: number
  positive?: boolean
}) {
  const id = useId()
  const width = 640
  if (data.length < 2) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-border bg-card/30 text-sm text-muted-foreground" style={{ height }}>
        Not enough data to plot.
      </div>
    )
  }
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const pad = 8
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = pad + (height - pad * 2) - ((v - min) / range) * (height - pad * 2)
    return [x, y] as const
  })
  const up = positive ?? data[data.length - 1] >= data[0]
  const stroke = up ? "var(--pos)" : "var(--neg)"
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")
  const area = `${line} L${width},${height} L0,${height} Z`
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`area-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.3" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#area-${id})`} />
      <path d={line} fill="none" stroke={stroke} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

/* --------------------------------- Bars ---------------------------------- */

export function BarRow({
  label,
  percent,
  value,
  index = 0,
}: {
  label: string
  percent: number
  value?: string
  index?: number
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-24 shrink-0 truncate text-sm text-muted-foreground">{label}</span>
      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.max(2, Math.min(100, percent))}%`,
            background: chartColor(index),
            transition: "width 0.8s cubic-bezier(0.16,1,0.3,1)",
          }}
        />
      </div>
      <span className="w-16 shrink-0 text-right font-mono text-xs text-foreground">{value ?? `${percent.toFixed(1)}%`}</span>
    </div>
  )
}
