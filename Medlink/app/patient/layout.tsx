import type { ReactNode } from "react"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { PatientSidebar } from "@/components/patient-sidebar"
import { Topbar } from "@/components/topbar"
import { AuthGuard } from "@/components/auth-guard"

export default function PatientLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard allow={["patient"]}>
      <SidebarProvider>
        <PatientSidebar />
        <SidebarInset>
          <Topbar />
          <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </AuthGuard>
  )
}
