"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/store"
import type { Role } from "@/lib/types"
import { MedLinkLogo } from "./medlink-logo"

export function AuthGuard({
  children,
  allow,
}: {
  children: React.ReactNode
  allow: Role[]
}) {
  const { user, authHydrated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!authHydrated) return
    if (user === null) {
      router.replace("/login")
      return
    }
    if (!allow.includes(user.role)) {
      router.replace(user.role === "patient" ? "/patient/dashboard" : "/dashboard")
    }
  }, [user, allow, router, authHydrated])

  if (!authHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <MedLinkLogo />
          <p className="text-sm text-muted-foreground">Checking access...</p>
        </div>
      </div>
    )
  }

  if (!user || !allow.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <MedLinkLogo />
          <p className="text-sm text-muted-foreground">Checking access...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

