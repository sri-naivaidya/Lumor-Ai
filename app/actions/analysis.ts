"use server"

import { db } from "@/lib/db"
import { savedAnalysis } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import type { Analysis } from "@/lib/ai/provider"

export type SavedAnalysis = typeof savedAnalysis.$inferSelect

export async function getSavedAnalyses(): Promise<SavedAnalysis[]> {
  const userId = await getUserId()
  return db
    .select()
    .from(savedAnalysis)
    .where(eq(savedAnalysis.userId, userId))
    .orderBy(desc(savedAnalysis.createdAt))
    .limit(100)
}

export async function getSavedAnalysis(id: number): Promise<SavedAnalysis | null> {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(savedAnalysis)
    .where(and(eq(savedAnalysis.id, id), eq(savedAnalysis.userId, userId)))
    .limit(1)
  return rows[0] ?? null
}

export async function saveAnalysis(input: {
  symbol: string
  name?: string
  horizon?: string
  analysis: Analysis
}) {
  const userId = await getUserId()
  const [row] = await db
    .insert(savedAnalysis)
    .values({
      userId,
      symbol: input.symbol.toUpperCase(),
      name: input.name ?? null,
      horizon: input.horizon ?? null,
      recommendation: input.analysis.recommendation ?? null,
      confidence: input.analysis.confidenceScore ?? null,
      analysis: input.analysis,
    })
    .returning({ id: savedAnalysis.id })
  revalidatePath("/history")
  return row.id
}

export async function deleteSavedAnalysis(id: number) {
  const userId = await getUserId()
  await db.delete(savedAnalysis).where(and(eq(savedAnalysis.id, id), eq(savedAnalysis.userId, userId)))
  revalidatePath("/history")
}
