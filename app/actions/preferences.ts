"use server"

import { db } from "@/lib/db"
import { userPreferences } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type UserPreferences = typeof userPreferences.$inferSelect

const DEFAULTS = {
  theme: "dark",
  accent: "blue",
  language: "en",
  currency: "USD",
  region: "US",
  priceAlerts: true,
  aiAlerts: true,
  portfolioAlerts: true,
  emailNotifications: false,
  reduceMotion: false,
  compactMode: false,
  publicProfile: false,
  bio: null as string | null,
}

export async function getPreferences(): Promise<UserPreferences> {
  const userId = await getUserId()
  const rows = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1)
  if (rows.length > 0) return rows[0]
  const [created] = await db
    .insert(userPreferences)
    .values({ userId, ...DEFAULTS })
    .onConflictDoNothing()
    .returning()
  if (created) return created
  const again = await db.select().from(userPreferences).where(eq(userPreferences.userId, userId)).limit(1)
  return again[0]
}

export async function updatePreferences(
  patch: Partial<Omit<UserPreferences, "userId" | "createdAt" | "updatedAt">>,
) {
  const userId = await getUserId()
  await db
    .insert(userPreferences)
    .values({ userId, ...DEFAULTS, ...patch })
    .onConflictDoUpdate({
      target: userPreferences.userId,
      set: { ...patch, updatedAt: new Date() },
    })
  revalidatePath("/settings")
  revalidatePath("/profile")
}
