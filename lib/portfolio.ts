// Client-safe portfolio math shared by dashboard + portfolio views.

export type HoldingInput = {
  id: number
  symbol: string
  name: string | null
  assetType: string | null
  quantity: string | number
  avgPrice: string | number
}

export type QuoteLite = {
  symbol: string
  price: number
  change: number
  changePercent: number
  currency: string
  previousClose: number
  sector?: string
  assetType?: string
  name?: string
}

export type ComputedHolding = {
  id: number
  symbol: string
  name: string
  assetType: string
  sector: string
  quantity: number
  avgPrice: number
  currency: string
  price: number
  changePercent: number
  invested: number
  marketValue: number
  pnl: number
  pnlPercent: number
  dayPnl: number
  weight: number
}

export type PortfolioSummary = {
  holdings: ComputedHolding[]
  invested: number
  marketValue: number
  totalPnl: number
  totalPnlPercent: number
  dayPnl: number
  dayPnlPercent: number
  currency: string
  healthScore: number
  diversification: number
  allocation: { label: string; value: number; percent: number }[]
  sectors: { label: string; value: number; percent: number }[]
}

function num(v: string | number): number {
  const n = typeof v === "string" ? Number.parseFloat(v) : v
  return Number.isFinite(n) ? n : 0
}

export function computePortfolio(
  holdings: HoldingInput[],
  quotes: Record<string, QuoteLite>,
): PortfolioSummary {
  const currency = Object.values(quotes)[0]?.currency ?? "USD"

  const computed: ComputedHolding[] = holdings.map((h) => {
    const q = quotes[h.symbol.toUpperCase()]
    const quantity = num(h.quantity)
    const avgPrice = num(h.avgPrice)
    const price = q?.price ?? avgPrice
    const invested = quantity * avgPrice
    const marketValue = quantity * price
    const pnl = marketValue - invested
    const prevClose = q?.previousClose ?? price
    const dayPnl = quantity * (price - prevClose)
    return {
      id: h.id,
      symbol: h.symbol.toUpperCase(),
      name: h.name || q?.name || h.symbol.toUpperCase(),
      assetType: h.assetType || q?.assetType || "EQUITY",
      sector: q?.sector || "Other",
      quantity,
      avgPrice,
      currency: q?.currency ?? currency,
      price,
      changePercent: q?.changePercent ?? 0,
      invested,
      marketValue,
      pnl,
      pnlPercent: invested > 0 ? (pnl / invested) * 100 : 0,
      dayPnl,
      weight: 0,
    }
  })

  const marketValue = computed.reduce((s, h) => s + h.marketValue, 0)
  const invested = computed.reduce((s, h) => s + h.invested, 0)
  const totalPnl = marketValue - invested
  const dayPnl = computed.reduce((s, h) => s + h.dayPnl, 0)
  const prevValue = marketValue - dayPnl

  for (const h of computed) h.weight = marketValue > 0 ? (h.marketValue / marketValue) * 100 : 0

  // Allocation by asset type
  const byType = new Map<string, number>()
  const bySector = new Map<string, number>()
  for (const h of computed) {
    byType.set(h.assetType, (byType.get(h.assetType) ?? 0) + h.marketValue)
    bySector.set(h.sector, (bySector.get(h.sector) ?? 0) + h.marketValue)
  }
  const toEntries = (m: Map<string, number>) =>
    [...m.entries()]
      .map(([label, value]) => ({ label, value, percent: marketValue > 0 ? (value / marketValue) * 100 : 0 }))
      .sort((a, b) => b.value - a.value)

  // Diversification: Herfindahl-based concentration → 0..100 (higher = more diversified)
  const n = computed.length
  const hhi = computed.reduce((s, h) => s + Math.pow(h.weight / 100, 2), 0)
  const diversification = n === 0 ? 0 : Math.round((1 - (hhi - 1 / n) / (1 - 1 / Math.max(n, 2))) * 100)

  // Health score: blend of returns, diversification, and today's momentum.
  const returnScore = Math.max(0, Math.min(100, 50 + (invested > 0 ? (totalPnl / invested) * 100 : 0) * 2.5))
  const divScore = Math.max(0, Math.min(100, diversification))
  const momentumScore = Math.max(0, Math.min(100, 50 + (prevValue > 0 ? (dayPnl / prevValue) * 100 : 0) * 8))
  const sizeScore = Math.max(0, Math.min(100, n * 14))
  const healthScore = Math.round(returnScore * 0.4 + divScore * 0.3 + momentumScore * 0.15 + sizeScore * 0.15)

  return {
    holdings: computed.sort((a, b) => b.marketValue - a.marketValue),
    invested,
    marketValue,
    totalPnl,
    totalPnlPercent: invested > 0 ? (totalPnl / invested) * 100 : 0,
    dayPnl,
    dayPnlPercent: prevValue > 0 ? (dayPnl / prevValue) * 100 : 0,
    currency,
    healthScore: Math.max(0, Math.min(100, healthScore)),
    diversification: Math.max(0, Math.min(100, diversification)),
    allocation: toEntries(byType),
    sectors: toEntries(bySector),
  }
}

export const ASSET_LABELS: Record<string, string> = {
  EQUITY: "Stocks",
  ETF: "ETFs",
  INDEX: "Indices",
  CRYPTOCURRENCY: "Crypto",
  CURRENCY: "Forex",
  COMMODITY: "Commodities",
  FUTURE: "Futures",
  OTHER: "Other",
}
