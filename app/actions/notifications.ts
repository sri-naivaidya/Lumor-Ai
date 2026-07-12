"use server"

import { db } from "@/lib/db"
import { notification } from "@/lib/db/schema"
import { getUserId } from "@/lib/session"
import { and, desc, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export type Notification = typeof notification.$inferSelect

export async function getNotifications(): Promise<Notification[]> {
  const userId = await getUserId()
  return db
    .select()
    .from(notification)
    .where(eq(notification.userId, userId))
    .orderBy(desc(notification.createdAt))
    .limit(100)
}

export async function getUnreadCount(): Promise<number> {
  const userId = await getUserId()
  const rows = await db
    .select({ id: notification.id })
    .from(notification)
    .where(and(eq(notification.userId, userId), eq(notification.read, false)))
  return rows.length
}

export async function createNotification(input: {
  kind?: string
  title: string
  body?: string
  symbol?: string
}) {
  const userId = await getUserId()
  await db.insert(notification).values({
    userId,
    kind: input.kind ?? "system",
    title: input.title,
    body: input.body ?? null,
    symbol: input.symbol ?? null,
  })
  revalidatePath("/notifications")
}

export async function markNotificationRead(id: number) {
  const userId = await getUserId()
  await db
    .update(notification)
    .set({ read: true })
    .where(and(eq(notification.id, id), eq(notification.userId, userId)))
  revalidatePath("/notifications")
}

export async function markAllNotificationsRead() {
  const userId = await getUserId()
  await db
    .update(notification)
    .set({ read: true })
    .where(and(eq(notification.userId, userId), eq(notification.read, false)))
  revalidatePath("/notifications")
}

export async function deleteNotification(id: number) {
  const userId = await getUserId()
  await db
    .delete(notification)
    .where(and(eq(notification.id, id), eq(notification.userId, userId)))
  revalidatePath("/notifications")
}

export async function clearNotifications() {
  const userId = await getUserId()
  await db.delete(notification).where(eq(notification.userId, userId))
  revalidatePath("/notifications")
}
