import {
  pgTable,
  text,
  timestamp,
  boolean,
  serial,
  integer,
  numeric,
  jsonb,
} from "drizzle-orm/pg-core"

// ---------------------------------------------------------------------------
// Better Auth tables (camelCase columns match Better Auth defaults — do not rename)
// ---------------------------------------------------------------------------

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})

// ---------------------------------------------------------------------------
// App tables — scoped per user via the userId column (no FK by design)
// ---------------------------------------------------------------------------

export const portfolioHolding = pgTable("portfolio_holding", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  symbol: text("symbol").notNull(),
  name: text("name"),
  assetType: text("assetType"),
  quantity: numeric("quantity").notNull().default("0"),
  avgPrice: numeric("avgPrice").notNull().default("0"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const watchlistItem = pgTable("watchlist_item", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  symbol: text("symbol").notNull(),
  name: text("name"),
  assetType: text("assetType"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const chatConversation = pgTable("chat_conversation", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  title: text("title").notNull().default("New chat"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})

export const chatMessage = pgTable("chat_message", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversationId").notNull(),
  userId: text("userId").notNull(),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const savedAnalysis = pgTable("saved_analysis", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  symbol: text("symbol").notNull(),
  name: text("name"),
  horizon: text("horizon"),
  recommendation: text("recommendation"),
  confidence: integer("confidence"),
  analysis: jsonb("analysis").notNull(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const notification = pgTable("notification", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  kind: text("kind").notNull().default("system"),
  title: text("title").notNull(),
  body: text("body"),
  symbol: text("symbol"),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const priceAlert = pgTable("price_alert", {
  id: serial("id").primaryKey(),
  userId: text("userId").notNull(),
  symbol: text("symbol").notNull(),
  name: text("name"),
  direction: text("direction").notNull().default("above"),
  targetPrice: numeric("targetPrice").notNull(),
  active: boolean("active").notNull().default(true),
  triggeredAt: timestamp("triggeredAt"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
})

export const userPreferences = pgTable("user_preferences", {
  userId: text("userId").primaryKey(),
  theme: text("theme").notNull().default("dark"),
  accent: text("accent").notNull().default("blue"),
  language: text("language").notNull().default("en"),
  currency: text("currency").notNull().default("USD"),
  region: text("region").notNull().default("US"),
  priceAlerts: boolean("priceAlerts").notNull().default(true),
  aiAlerts: boolean("aiAlerts").notNull().default(true),
  portfolioAlerts: boolean("portfolioAlerts").notNull().default(true),
  emailNotifications: boolean("emailNotifications").notNull().default(false),
  reduceMotion: boolean("reduceMotion").notNull().default(false),
  compactMode: boolean("compactMode").notNull().default(false),
  publicProfile: boolean("publicProfile").notNull().default(false),
  bio: text("bio"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
})
