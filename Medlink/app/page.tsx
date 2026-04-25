"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/store"
import { MedLinkLogo } from "@/components/medlink-logo"

export default function HomePage() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user === null) {
      router.replace("/login")
    } else if (user.role === "patient") {
      router.replace("/patient/dashboard")
    } else {
      router.replace("/dashboard")
    }
  }, [user, router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <MedLinkLogo />
        <p className="text-sm text-muted-foreground">Loading MedLink...</p>
      </div>
    </div>
  )
}
