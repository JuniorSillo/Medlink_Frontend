"use client"

import { useState } from "react"
import { useAuth } from "@/lib/store"
import { AppSidebar } from "@/components/app-sidebar"
import { Topbar } from "@/components/topbar"
import { AuthGuard } from "@/components/auth-guard"
import { Sheet, SheetContent } from "@/components/ui/sheet"

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <AuthGuard allow={["receptionist", "nurse", "doctor", "admin"]}>
      <div className="flex min-h-screen bg-background">
        <div className="hidden lg:block">
          {user && <AppSidebar role={user.role} />}
        </div>
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-72 p-0">
            {user && <AppSidebar role={user.role} onNavigate={() => setMobileOpen(false)} />}
          </SheetContent>
        </Sheet>
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onOpenSidebar={() => setMobileOpen(true)} />
          <main className="clinical-scroll flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
        </div>
      </div>
    </AuthGuard>
  )
}
