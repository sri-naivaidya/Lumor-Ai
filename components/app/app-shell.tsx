"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { AnimatePresence, motion } from "motion/react"
import useSWR from "swr"
import { authClient } from "@/lib/auth-client"
import { LumoraMark } from "@/components/lumora-mark"
import {
  LayoutDashboard,
  Briefcase,
  Star,
  GitCompareArrows,
  Sparkles,
  History,
  Bell,
  User as UserIcon,
  Settings,
  LogOut,
  Menu,
  X,
  LineChart,
  Loader2,
} from "lucide-react"

type NavUser = { name?: string | null; email?: string | null; image?: string | null }

const NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Portfolio", href: "/portfolio", icon: Briefcase },
  { label: "Watchlist", href: "/watchlist", icon: Star },
  { label: "Markets", href: "/markets", icon: LineChart },
  { label: "Compare", href: "/compare", icon: GitCompareArrows },
  { label: "AI Chat", href: "/chat", icon: Sparkles },
  { label: "History", href: "/history", icon: History },
  { label: "Notifications", href: "/notifications", icon: Bell },
]

const NAV_SECONDARY = [
  { label: "Profile", href: "/profile", icon: UserIcon },
  { label: "Settings", href: "/settings", icon: Settings },
]

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function initials(name?: string | null, email?: string | null) {
  const base = (name || email || "?").trim()
  const parts = base.split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return base.slice(0, 2).toUpperCase()
}

export function AppShell({ user, children }: { user: NavUser; children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const { data: notif } = useSWR<{ unread: number }>("/api/notifications/unread", fetcher, {
    refreshInterval: 60_000,
  })
  const unread = notif?.unread ?? 0

  async function handleSignOut() {
    setSigningOut(true)
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  const NavList = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <nav className="flex flex-col gap-1">
        {NAV.map((item) => {
          const active = pathname === item.href || (item.href !== "/markets" && pathname.startsWith(item.href + "/"))
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 -z-10 rounded-xl border border-white/10 bg-white/8"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <item.icon className={`h-4 w-4 ${active ? "text-accent" : ""}`} />
              <span className="flex-1">{item.label}</span>
              {item.href === "/notifications" && unread > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="my-4 h-px bg-border" />

      <nav className="flex flex-col gap-1">
        {NAV_SECONDARY.map((item) => {
          const active = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <item.icon className={`h-4 w-4 ${active ? "text-accent" : ""}`} />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </>
  )

  const UserCard = () => (
    <div className="glass mt-4 flex items-center gap-3 rounded-2xl p-2.5">
      {user.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image || "/placeholder.svg"} alt="" className="h-9 w-9 rounded-full object-cover" />
      ) : (
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
          {initials(user.name, user.email)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{user.name || "Lumora member"}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <button
        onClick={handleSignOut}
        disabled={signingOut}
        aria-label="Sign out"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-neg/10 hover:text-neg disabled:opacity-60"
      >
        {signingOut ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
      </button>
    </div>
  )

  return (
    <div className="relative z-10 mx-auto flex w-full max-w-[1500px] gap-6 px-4 py-4 lg:px-6">
      {/* Desktop sidebar */}
      <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-64 shrink-0 flex-col lg:flex">
        <div className="glass-panel flex h-full flex-col rounded-3xl p-4">
          <Link href="/dashboard" className="flex items-center gap-2.5 px-2 py-2">
            <LumoraMark className="h-7 w-7" />
            <span className="font-display text-lg font-semibold tracking-tight">Lumora</span>
          </Link>
          <div className="mt-4 flex-1 overflow-y-auto">
            <NavList />
          </div>
          <UserCard />
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 py-3 lg:hidden">
        <div className="glass-strong flex w-full items-center justify-between rounded-2xl px-3 py-2.5">
          <Link href="/dashboard" className="flex items-center gap-2">
            <LumoraMark className="h-6 w-6" />
            <span className="font-display font-semibold tracking-tight">Lumora</span>
          </Link>
          <div className="flex items-center gap-1.5">
            <Link
              href="/notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
              )}
            </Link>
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-foreground"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 38 }}
              className="fixed inset-y-0 left-0 z-50 w-72 p-3 lg:hidden"
            >
              <div className="glass-strong flex h-full flex-col rounded-3xl p-4">
                <div className="flex items-center justify-between px-2 py-2">
                  <Link href="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5">
                    <LumoraMark className="h-7 w-7" />
                    <span className="font-display text-lg font-semibold tracking-tight">Lumora</span>
                  </Link>
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground"
                    aria-label="Close menu"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-4 flex-1 overflow-y-auto">
                  <NavList onNavigate={() => setMobileOpen(false)} />
                </div>
                <UserCard />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Content */}
      <main className="min-w-0 flex-1 pt-16 lg:pt-0">{children}</main>
    </div>
  )
}
