import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/session"
import { AmbientBackground } from "@/components/ambient-background"
import { AppShell } from "@/components/app/app-shell"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user) redirect("/sign-in")

  return (
    <>
      <AmbientBackground />
      <AppShell user={{ name: user.name, email: user.email, image: user.image }}>{children}</AppShell>
    </>
  )
}
