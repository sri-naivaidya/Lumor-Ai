import { Pool } from "pg"

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const statements = [
  // ---- Better Auth core tables (public schema, camelCase to match schema.ts) ----
  `CREATE TABLE IF NOT EXISTS "user" (
    "id" text PRIMARY KEY,
    "name" text NOT NULL,
    "email" text NOT NULL UNIQUE,
    "emailVerified" boolean NOT NULL DEFAULT false,
    "image" text,
    "createdAt" timestamp NOT NULL DEFAULT now(),
    "updatedAt" timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS "session" (
    "id" text PRIMARY KEY,
    "expiresAt" timestamp NOT NULL,
    "token" text NOT NULL UNIQUE,
    "createdAt" timestamp NOT NULL DEFAULT now(),
    "updatedAt" timestamp NOT NULL DEFAULT now(),
    "ipAddress" text,
    "userAgent" text,
    "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS "account" (
    "id" text PRIMARY KEY,
    "accountId" text NOT NULL,
    "providerId" text NOT NULL,
    "userId" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
    "accessToken" text,
    "refreshToken" text,
    "idToken" text,
    "accessTokenExpiresAt" timestamp,
    "refreshTokenExpiresAt" timestamp,
    "scope" text,
    "password" text,
    "createdAt" timestamp NOT NULL DEFAULT now(),
    "updatedAt" timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS "verification" (
    "id" text PRIMARY KEY,
    "identifier" text NOT NULL,
    "value" text NOT NULL,
    "expiresAt" timestamp NOT NULL,
    "createdAt" timestamp DEFAULT now(),
    "updatedAt" timestamp DEFAULT now()
  )`,

  // ---- App tables ----
  `CREATE TABLE IF NOT EXISTS "portfolio_holding" (
    "id" serial PRIMARY KEY,
    "userId" text NOT NULL,
    "symbol" text NOT NULL,
    "name" text,
    "assetType" text,
    "quantity" numeric NOT NULL DEFAULT '0',
    "avgPrice" numeric NOT NULL DEFAULT '0',
    "createdAt" timestamp NOT NULL DEFAULT now(),
    "updatedAt" timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS "watchlist_item" (
    "id" serial PRIMARY KEY,
    "userId" text NOT NULL,
    "symbol" text NOT NULL,
    "name" text,
    "assetType" text,
    "createdAt" timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS "watchlist_user_symbol_idx" ON "watchlist_item" ("userId","symbol")`,

  // ---- AI chat history ----
  `CREATE TABLE IF NOT EXISTS "chat_conversation" (
    "id" serial PRIMARY KEY,
    "userId" text NOT NULL,
    "title" text NOT NULL DEFAULT 'New chat',
    "createdAt" timestamp NOT NULL DEFAULT now(),
    "updatedAt" timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS "chat_message" (
    "id" serial PRIMARY KEY,
    "conversationId" integer NOT NULL REFERENCES "chat_conversation"("id") ON DELETE CASCADE,
    "userId" text NOT NULL,
    "role" text NOT NULL,
    "content" text NOT NULL,
    "createdAt" timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS "chat_message_conversation_idx" ON "chat_message" ("conversationId")`,

  // ---- Saved analyses ----
  `CREATE TABLE IF NOT EXISTS "saved_analysis" (
    "id" serial PRIMARY KEY,
    "userId" text NOT NULL,
    "symbol" text NOT NULL,
    "name" text,
    "horizon" text,
    "recommendation" text,
    "confidence" integer,
    "analysis" jsonb NOT NULL,
    "createdAt" timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS "saved_analysis_user_idx" ON "saved_analysis" ("userId")`,

  // ---- Notifications ----
  `CREATE TABLE IF NOT EXISTS "notification" (
    "id" serial PRIMARY KEY,
    "userId" text NOT NULL,
    "kind" text NOT NULL DEFAULT 'system',
    "title" text NOT NULL,
    "body" text,
    "symbol" text,
    "read" boolean NOT NULL DEFAULT false,
    "createdAt" timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS "notification_user_idx" ON "notification" ("userId")`,

  // ---- Price alerts (drives notifications) ----
  `CREATE TABLE IF NOT EXISTS "price_alert" (
    "id" serial PRIMARY KEY,
    "userId" text NOT NULL,
    "symbol" text NOT NULL,
    "name" text,
    "direction" text NOT NULL DEFAULT 'above',
    "targetPrice" numeric NOT NULL,
    "active" boolean NOT NULL DEFAULT true,
    "triggeredAt" timestamp,
    "createdAt" timestamp NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS "price_alert_user_idx" ON "price_alert" ("userId")`,

  // ---- User preferences ----
  `CREATE TABLE IF NOT EXISTS "user_preferences" (
    "userId" text PRIMARY KEY,
    "theme" text NOT NULL DEFAULT 'dark',
    "accent" text NOT NULL DEFAULT 'blue',
    "language" text NOT NULL DEFAULT 'en',
    "currency" text NOT NULL DEFAULT 'USD',
    "region" text NOT NULL DEFAULT 'US',
    "priceAlerts" boolean NOT NULL DEFAULT true,
    "aiAlerts" boolean NOT NULL DEFAULT true,
    "portfolioAlerts" boolean NOT NULL DEFAULT true,
    "emailNotifications" boolean NOT NULL DEFAULT false,
    "reduceMotion" boolean NOT NULL DEFAULT false,
    "compactMode" boolean NOT NULL DEFAULT false,
    "publicProfile" boolean NOT NULL DEFAULT false,
    "bio" text,
    "createdAt" timestamp NOT NULL DEFAULT now(),
    "updatedAt" timestamp NOT NULL DEFAULT now()
  )`,
]

const run = async () => {
  const client = await pool.connect()
  try {
    for (const sql of statements) {
      await client.query(sql)
      console.log("OK:", sql.slice(0, 60).replace(/\s+/g, " ").trim())
    }
    console.log("\nMigration complete.")
  } finally {
    client.release()
    await pool.end()
  }
}

run().catch((e) => {
  console.error("Migration failed:", e.message)
  process.exit(1)
})
