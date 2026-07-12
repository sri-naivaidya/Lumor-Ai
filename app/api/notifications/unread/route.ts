import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { notification } from "@/lib/db/schema"
import { getCurrentUser } from "@/lib/session"
import { and, eq } from "drizzle-orm"

export const runtime = "nodejs"

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ unread: 0 })
  const rows = await db
    .select({ id: notification.id })
    .from(notification)
    .where(and(eq(notification.userId, user.id), eq(notification.read, false)))
  return NextResponse.json({ unread: rows.length }, { headers: { "Cache-Control": "no-store" } })
}
