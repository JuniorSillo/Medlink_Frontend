"use client"

import { Bell, LogOut, Menu, Search, Settings, UserCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ThemeToggle } from "./theme-toggle"
import { useApp, useAuth } from "@/lib/store"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

export function Topbar({ onOpenSidebar }: { onOpenSidebar?: () => void }) {
  const { user, logout } = useAuth()
  const { patients } = useApp()
  const router = useRouter()

  if (!user) return null

  const initials = user.name
    .split(" ")
    .slice(-2)
    .map((n) => n[0])
    .join("")

  const criticalCount = patients.filter((p) => p.currentSats === "red" || p.currentSats === "orange").length
  const profileHref = user.role === "patient" ? "/patient/profile" : "/profile"

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur">
      {onOpenSidebar && (
        <Button variant="ghost" size="icon" className="lg:hidden" onClick={onOpenSidebar} aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </Button>
      )}

      <div className="relative hidden max-w-md flex-1 md:block">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input placeholder="Search patients, file number, ID..." className="pl-9" />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {user.role !== "patient" && criticalCount > 0 && (
          <div className="hidden items-center gap-2 rounded-full border border-destructive/30 bg-destructive/5 px-3 py-1 text-xs font-medium text-destructive md:flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-destructive" />
            {criticalCount} critical patient{criticalCount !== 1 ? "s" : ""}
          </div>
        )}
        <ThemeToggle />
        <Button variant="ghost" size="icon" aria-label="Notifications" onClick={() => toast.info("3 new notifications")}>
          <Bell className="h-5 w-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 px-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs">{initials}</AvatarFallback>
              </Avatar>
              <div className="hidden flex-col items-start text-left md:flex">
                <span className="text-sm font-medium leading-tight">{user.name}</span>
                <span className="text-[10px] uppercase tracking-wide text-muted-foreground">{user.role}</span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{user.name}</span>
                <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push(profileHref)}>
              <UserCircle2 className="mr-2 h-4 w-4" /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={async () => {
                try {
                  await logout()
                } finally {
                  router.push("/login")
                  toast.success("Signed out")
                }
              }}
            >
              <LogOut className="mr-2 h-4 w-4" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}

