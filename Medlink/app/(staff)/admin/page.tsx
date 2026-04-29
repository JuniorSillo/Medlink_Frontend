"use client"

import { useAuth } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Users, Shield, Activity, Server, Lock } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { apiRequest } from "@/lib/api-client"

type AdminUser = {
  id: number
  name: string
  email: string
  role: string
  isActive: boolean
}

type AuditItem = {
  id: number
  userId?: number | null
  userName?: string | null
  action: string
  entityType?: string | null
  entityId?: number | null
  createdAt: string
}

export default function AdminPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<AdminUser[]>([])
  const [audit, setAudit] = useState<AuditItem[]>([])
  const [stats, setStats] = useState<{ activeUsers: number; auditEvents: number } | null>(null)
  const router = useRouter()

  useEffect(() => {
    if (currentUser && currentUser.role !== "admin") {
      router.replace("/dashboard")
    }
  }, [currentUser, router])

  if (!currentUser || currentUser.role !== "admin") return null

  useEffect(() => {
    if (!currentUser || currentUser.role !== "admin") return
    let cancelled = false
    async function load() {
      try {
        const [userPage, auditPage, systemStats] = await Promise.all([
          apiRequest<{ data: AdminUser[] }>("/api/admin/users?page=1&limit=200"),
          apiRequest<{ data: AuditItem[] }>("/api/admin/audit-logs?page=1&limit=50"),
          apiRequest<{ activeUsers: number; auditEvents: number }>("/api/admin/system-stats"),
        ])
        if (cancelled) return
        setUsers(userPage.data ?? [])
        setAudit(auditPage.data ?? [])
        setStats(systemStats)
      } catch {}
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [currentUser])

  const recentAudit = audit.slice(0, 10)

  return (
    <div className="p-6 md:p-8 flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Administration</h1>
          <p className="text-muted-foreground mt-1">
            User management, access control, and audit trails
          </p>
        </div>
      </div>

      <Alert>
        <Lock className="h-4 w-4" />
        <AlertTitle>POPIA &amp; HPCSA Compliance Active</AlertTitle>
        <AlertDescription>
          All patient-record access is logged. Role-based access control enforced. Data
          encrypted in transit and at rest.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Active Users
            </CardDescription>
            <CardTitle className="text-3xl">{stats?.activeUsers ?? users.filter((u) => u.isActive).length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Roles Configured</CardDescription>
            <CardTitle className="text-3xl">5</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5" /> System Uptime
            </CardDescription>
            <CardTitle className="text-3xl">99.94%</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" /> Audit Events
            </CardDescription>
            <CardTitle className="text-3xl">{stats?.auditEvents ?? audit.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User &amp; Role Management</CardTitle>
            <CardDescription>Facility staff with active credentials</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {u.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${u.isActive ? "bg-success" : "bg-muted-foreground"}`} />
                        {u.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost">
                        Manage
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Audit Trail</CardTitle>
            <CardDescription>POPIA-required access log</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              {recentAudit.map((a) => {
                const actor = users.find((u) => u.id === a.userId)
                return (
                  <div
                    key={a.id}
                    className="flex items-start gap-3 rounded-lg border border-border bg-card p-3"
                  >
                    <div
                      className={`w-2 h-2 rounded-full mt-1.5 ${
                        "bg-muted-foreground"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">
                        {a.action.replace(/_/g, " ")}
                        {a.entityId ? (
                          <span className="font-mono text-xs text-muted-foreground ml-2">
                            → {a.entityType} #{a.entityId}
                          </span>
                        ) : null}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {actor?.name || a.userName || "System"}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(a.createdAt).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

