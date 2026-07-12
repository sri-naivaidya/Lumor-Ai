// Client-safe formatting helpers shared across the app UI.

const CURRENCY_SYMBOL: Record<string, string> = {
  USD: "$",
  INR: "₹",
  GBP: "£",
  EUR: "€",
  JPY: "¥",
}

export function currencySymbol(ccy?: string): string {
  if (!ccy) return "$"
  return CURRENCY_SYMBOL[ccy.toUpperCase()] ?? ""
}

export function formatMoney(n: number | null | undefined, ccy = "USD", opts?: { compact?: boolean }): string {
  if (n == null || !Number.isFinite(n)) return "—"
  const sym = currencySymbol(ccy)
  if (opts?.compact) return `${sym}${compact(n)}`
  const decimals = Math.abs(n) >= 1000 ? 2 : Math.abs(n) < 1 ? 4 : 2
  const value = n.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
  return sym ? `${sym}${value}` : `${value} ${ccy}`
}

export function compact(n?: number | null): string {
  if (n == null || !Number.isFinite(n)) return "—"
  const abs = Math.abs(n)
  const sign = n < 0 ? "-" : ""
  if (abs >= 1e12) return `${sign}${(abs / 1e12).toFixed(2)}T`
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)}B`
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(2)}M`
  if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(1)}K`
  return n.toLocaleString()
}

export function formatPercent(n: number | null | undefined, digits = 2): string {
  if (n == null || !Number.isFinite(n)) return "—"
  return `${n >= 0 ? "+" : ""}${n.toFixed(digits)}%`
}

export function formatSignedMoney(n: number | null | undefined, ccy = "USD"): string {
  if (n == null || !Number.isFinite(n)) return "—"
  const sym = currencySymbol(ccy)
  const value = Math.abs(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${n >= 0 ? "+" : "-"}${sym}${value}`
}

export function relativeTime(date: Date | string | number): string {
  const d = new Date(date).getTime()
  const diff = Date.now() - d
  const s = Math.round(diff / 1000)
  if (s < 60) return "just now"
  const m = Math.round(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h}h ago`
  const days = Math.round(h / 24)
  if (days < 7) return `${days}d ago`
  return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" })
}
