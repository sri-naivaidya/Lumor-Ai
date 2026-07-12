import { NextResponse } from "next/server"
import { db } from "@/lib/db"
import { chatConversation, chatMessage } from "@/lib/db/schema"
import { getCurrentUser } from "@/lib/session"
import { and, asc, eq } from "drizzle-orm"
import { buildInstrumentContext } from "@/lib/context"
import { searchSymbols, resolveSymbol } from "@/lib/market"
import {
  generateChatReply,
  getAiErrorDiagnostic,
  AiConfigError,
  AiBillingError,
  type ChatTurn,
} from "@/lib/ai/provider"
import { rateLimit, clientIp } from "@/lib/ratelimit"

export const runtime = "nodejs"
export const maxDuration = 60

const STOPWORDS = new Set([
  "SHOULD", "BUY", "SELL", "HOLD", "COMPARE", "VS", "THE", "AND", "FOR", "WITH",
  "MY", "BUDGET", "IS", "BUILD", "SAFE", "PORTFOLIO", "EXPLAIN", "THIS", "STOCK",
  "SIMPLY", "WHAT", "ABOUT", "HELP", "ME", "GOOD", "BAD", "NOW", "TODAY", "PLEASE",
  "CAN", "YOU", "TELL", "GIVE", "INVEST", "MONEY", "RUPEES", "DOLLARS", "WHICH",
  "BETTER", "OR", "A", "AN", "TO", "OF", "IN", "ON", "DO", "HOW", "WHY", "ARE",
])

/** Best-effort detection of up to 2 instruments referenced in the message. */
async function detectSymbols(message: string): Promise<string[]> {
  const upper = message.toUpperCase()
  const tokens = Array.from(new Set(upper.match(/[A-Z][A-Z.&]{1,14}/g) ?? []))
    .filter((t) => !STOPWORDS.has(t) && t.length >= 2)
    .slice(0, 6)

  const found: string[] = []
  for (const tok of tokens) {
    if (found.length >= 2) break
    try {
      const results = await searchSymbols(tok)
      const match = results.find(
        (r) =>
          r.symbol.toUpperCase() === resolveSymbol(tok).toUpperCase() ||
          r.symbol.toUpperCase().startsWith(tok) ||
          r.name.toUpperCase().includes(tok),
      )
      if (match && !found.includes(match.symbol)) found.push(match.symbol)
    } catch {
      // ignore
    }
  }
  return found
}

export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const limit = rateLimit(`chat:${clientIp(req)}`, 20, 60_000)
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many messages. Please wait a moment." }, { status: 429 })
  }

  let body: { conversationId?: number; message?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 })
  }

  const message = body.message?.trim()
  if (!message) return NextResponse.json({ error: "Empty message." }, { status: 400 })
  if (message.length > 2000) return NextResponse.json({ error: "Message too long." }, { status: 400 })

  // Resolve or create the conversation (scoped to the user).
  let conversationId = body.conversationId
  if (conversationId) {
    const owned = await db
      .select({ id: chatConversation.id, title: chatConversation.title })
      .from(chatConversation)
      .where(and(eq(chatConversation.id, conversationId), eq(chatConversation.userId, user.id)))
      .limit(1)
    if (owned.length === 0) return NextResponse.json({ error: "Conversation not found." }, { status: 404 })
  } else {
    const [row] = await db
      .insert(chatConversation)
      .values({ userId: user.id, title: message.slice(0, 60) })
      .returning({ id: chatConversation.id })
    conversationId = row.id
  }

  // Load prior turns for context (last 12).
  const prior = await db
    .select({ role: chatMessage.role, content: chatMessage.content })
    .from(chatMessage)
    .where(eq(chatMessage.conversationId, conversationId))
    .orderBy(asc(chatMessage.createdAt))

  // Persist the user's message immediately.
  await db.insert(chatMessage).values({ conversationId, userId: user.id, role: "user", content: message })

  // Assemble grounded market context for any instruments referenced.
  let dataContext = ""
  try {
    const symbols = await detectSymbols(message)
    if (symbols.length > 0) {
      const contexts = await Promise.all(
        symbols.map((s) => buildInstrumentContext(s, { newsCount: 4 }).catch(() => null)),
      )
      dataContext = contexts
        .filter((c): c is NonNullable<typeof c> => c !== null)
        .map((c) => c.context)
        .join("\n\n---\n\n")
    }
  } catch {
    // grounding is best-effort
  }

  const history: ChatTurn[] = [
    ...prior.slice(-12).map((m) => ({ role: m.role as ChatTurn["role"], content: m.content })),
    { role: "user", content: message },
  ]

  try {
    const reply = await generateChatReply({ messages: history, dataContext: dataContext || undefined })
    await db.insert(chatMessage).values({ conversationId, userId: user.id, role: "assistant", content: reply })
    await db
      .update(chatConversation)
      .set({ updatedAt: new Date() })
      .where(eq(chatConversation.id, conversationId))
    return NextResponse.json({ conversationId, reply }, { headers: { "Cache-Control": "no-store" } })
  } catch (err) {
    const message =
      err instanceof AiBillingError
        ? "AI chat is temporarily unavailable — the Gemini API quota has been exhausted. Please try again later."
        : err instanceof AiConfigError
          ? "AI chat is not configured. Add a GEMINI_API_KEY in Project Settings to enable it."
          : "AI chat is temporarily unavailable — the model provider returned an error."
    console.error("[Lumora AI] chat failed", getAiErrorDiagnostic(err))
    await db.insert(chatMessage).values({ conversationId, userId: user.id, role: "assistant", content: message })
    return NextResponse.json({ conversationId, reply: message }, { status: 200 })
  }
}
