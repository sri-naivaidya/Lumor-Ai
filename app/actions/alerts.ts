"use server"

import { db } from "@/lib/db"
import { priceAlert } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type PriceAlert = typeof priceAlert.$inferSelect

export async function getAlerts(): Promise<PriceAlert[]> {
  const userId = await getUserId()
  return db
    .select()
    .from(priceAlert)
    .where(eq(priceAlert.userId, userId))
    .orderBy(desc(priceAlert.createdAt))
}

export async function createAlert(input: {
  symbol: string
  name?: string
  direction: "above" | "below"
  targetPrice: number
}) {
  const userId = await getUserId()
  const symbol = input.symbol.trim().toUpperCase()
  if (!symbol) throw new Error("Symbol is required")
  if (!Number.isFinite(input.targetPrice) || input.targetPrice <= 0)
    throw new Error("Target price must be greater than 0")
  await db.insert(priceAlert).values({
    userId,
    symbol,
    name: input.name ?? null,
    direction: input.direction,
    targetPrice: String(input.targetPrice),
  })
  revalidatePath("/notifications")
}

export async function deleteAlert(id: number) {
  const userId = await getUserId()
  await db.delete(priceAlert).where(and(eq(priceAlert.id, id), eq(priceAlert.userId, userId)))
  revalidatePath("/notifications")
}

export async function toggleAlert(id: number, active: boolean) {
  const userId = await getUserId()
  await db
    .update(priceAlert)
    .set({ active })
    .where(and(eq(priceAlert.id, id), eq(priceAlert.userId, userId)))
  revalidatePath("/notifications")
}
