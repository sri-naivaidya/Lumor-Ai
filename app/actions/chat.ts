"use server"

import { db } from "@/lib/db"
import { chatConversation, chatMessage } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, asc, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type ChatConversation = typeof chatConversation.$inferSelect
export type ChatMessage = typeof chatMessage.$inferSelect

export async function getConversations(): Promise<ChatConversation[]> {
  const userId = await getUserId()
  return db
    .select()
    .from(chatConversation)
    .where(eq(chatConversation.userId, userId))
    .orderBy(desc(chatConversation.updatedAt))
    .limit(100)
}

export async function getConversation(
  id: number,
): Promise<{ conversation: ChatConversation; messages: ChatMessage[] } | null> {
  const userId = await getUserId()
  const rows = await db
    .select()
    .from(chatConversation)
    .where(and(eq(chatConversation.id, id), eq(chatConversation.userId, userId)))
    .limit(1)
  if (rows.length === 0) return null
  const messages = await db
    .select()
    .from(chatMessage)
    .where(eq(chatMessage.conversationId, id))
    .orderBy(asc(chatMessage.createdAt))
  return { conversation: rows[0], messages }
}

export async function createConversation(title?: string): Promise<number> {
  const userId = await getUserId()
  const [row] = await db
    .insert(chatConversation)
    .values({ userId, title: title?.slice(0, 80) || "New chat" })
    .returning({ id: chatConversation.id })
  revalidatePath("/chat")
  return row.id
}

export async function renameConversation(id: number, title: string) {
  const userId = await getUserId()
  await db
    .update(chatConversation)
    .set({ title: title.slice(0, 80) || "Untitled", updatedAt: new Date() })
    .where(and(eq(chatConversation.id, id), eq(chatConversation.userId, userId)))
  revalidatePath("/chat")
}

export async function deleteConversation(id: number) {
  const userId = await getUserId()
  await db
    .delete(chatConversation)
    .where(and(eq(chatConversation.id, id), eq(chatConversation.userId, userId)))
  revalidatePath("/chat")
}
