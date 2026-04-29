"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  LayoutDashboard,
  Calendar,
  Pill,
  CreditCard,
  FileText,
  Stethoscope,
  Video,
  Heart,
  LogOut,
} from "lucide-react"
import { MedLinkLogo } from "@/components/medlink-logo"
import { useAuth } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

const items = [
  { title: "Overview", url: "/patient/dashboard", icon: LayoutDashboard },
  { title: "Appointments", url: "/patient/appointments", icon: Calendar },
  { title: "Billing", url: "/patient/billing", icon: CreditCard },
  { title: "My Prescriptions", url: "/patient/prescriptions", icon: Pill },
  { title: "Medical Records", url: "/patient/records", icon: FileText },
  { title: "Symptom Checker", url: "/patient/symptom-checker", icon: Stethoscope },
  { title: "Telemedicine", url: "/patient/telemedicine", icon: Video },
]

export function PatientSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const router = useRouter()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-3">
          <MedLinkLogo className="h-8 w-8" />
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="font-sans text-base font-semibold text-sidebar-foreground">MedLink</span>
            <span className="text-xs text-muted-foreground">Patient Portal</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>My Health</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={pathname === item.url} tooltip={item.title}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-2 group-data-[collapsible=icon]:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Heart className="h-4 w-4" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">{user?.name}</span>
            <span className="text-xs text-muted-foreground">Patient</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Sign out"
            onClick={async () => {
              try {
                await logout()
              } finally {
                router.push("/login")
              }
            }}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}

