"use client"

import { motion, type HTMLMotionProps } from "motion/react"
import type { ReactNode } from "react"

/* -------------------------------------------------------------------------- */
/* GlassCard — the base surface for every panel                                */
/* -------------------------------------------------------------------------- */

export function GlassCard({
  children,
  className = "",
  hover = false,
  edge = false,
  ...rest
}: {
  children: ReactNode
  className?: string
  hover?: boolean
  edge?: boolean
} & HTMLMotionProps<"div">) {
  return (
    <motion.div
      className={`glass-panel relative rounded-3xl ${edge ? "edge-light" : ""} ${
        hover ? "lift hover:border-white/15" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  )
}

/* -------------------------------------------------------------------------- */
/* Section heading                                                             */
/* -------------------------------------------------------------------------- */

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && (
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-accent">{eyebrow}</p>
        )}
        <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
        {description && <p className="mt-1.5 max-w-2xl text-pretty text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Stat tile                                                                   */
/* -------------------------------------------------------------------------- */

export function StatTile({
  label,
  value,
  sub,
  tone = "default",
  icon,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  tone?: "default" | "pos" | "neg"
  icon?: ReactNode
}) {
  const toneClass = tone === "pos" ? "text-pos" : tone === "neg" ? "text-neg" : "text-foreground"
  return (
    <div className="glass-panel lift rounded-3xl p-5 hover:border-white/15">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <div className={`font-display mt-3 text-2xl font-semibold tracking-tight ${toneClass}`}>{value}</div>
      {sub != null && <div className="mt-1 text-xs text-muted-foreground">{sub}</div>}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Buttons                                                                     */
/* -------------------------------------------------------------------------- */

export function PrimaryButton({
  children,
  className = "",
  ...rest
}: { children: ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-sm font-medium text-background transition-all hover:bg-foreground/90 disabled:opacity-50 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function GhostButton({
  children,
  className = "",
  ...rest
}: { children: ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm text-muted-foreground transition-all hover:border-foreground/30 hover:text-foreground disabled:opacity-50 ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/* Empty state                                                                 */
/* -------------------------------------------------------------------------- */

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border/70 px-6 py-16 text-center">
      {icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-muted-foreground">
          {icon}
        </div>
      )}
      <h3 className="font-display text-lg font-semibold text-foreground">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-pretty text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Skeleton                                                                    */
/* -------------------------------------------------------------------------- */

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-2xl ${className}`} />
}

/* -------------------------------------------------------------------------- */
/* Recommendation / rating badge                                               */
/* -------------------------------------------------------------------------- */

const REC_TONE: Record<string, string> = {
  "Strong Buy": "bg-pos/15 text-pos border-pos/30",
  Buy: "bg-pos/12 text-pos border-pos/25",
  Hold: "bg-accent/12 text-accent border-accent/25",
  Wait: "bg-accent/12 text-accent border-accent/25",
  Neutral: "bg-muted/40 text-muted-foreground border-border",
  Sell: "bg-neg/12 text-neg border-neg/25",
  "Strong Sell": "bg-neg/15 text-neg border-neg/30",
}

export function RecBadge({ value, className = "" }: { value?: string | null; className?: string }) {
  if (!value) return null
  const tone = REC_TONE[value] ?? "bg-muted/40 text-muted-foreground border-border"
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${tone} ${className}`}>
      {value}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* Confidence / score ring                                                     */
/* -------------------------------------------------------------------------- */

export function ScoreRing({
  value,
  size = 72,
  label,
}: {
  value: number
  size?: number
  label?: string
}) {
  const stroke = 6
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(100, value))
  const offset = c - (clamped / 100) * c
  const hue = clamped >= 66 ? 168 : clamped >= 40 ? 90 : 22
  const color = `oklch(0.78 0.14 ${hue})`
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="oklch(0.99 0 0 / 0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.9s cubic-bezier(0.16,1,0.3,1)" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-display text-lg font-semibold text-foreground">{Math.round(clamped)}</span>
        {label && <span className="text-[9px] uppercase tracking-wide text-muted-foreground">{label}</span>}
      </div>
    </div>
  )
}
