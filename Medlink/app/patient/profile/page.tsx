"use client"

import { useAuth } from "@/lib/store"
import type { ReactNode } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { UserCircle2, Mail, ShieldCheck, Hash } from "lucide-react"

export default function PatientProfilePage() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">Your account details and portal access information.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCircle2 className="h-5 w-5" />
            Account details
          </CardTitle>
          <CardDescription>Information currently available from your authenticated session</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <InfoRow icon={<Hash className="h-4 w-4" />} label="User ID" value={user.id} />
          <InfoRow icon={<Mail className="h-4 w-4" />} label="Email" value={user.email} />
          <InfoRow icon={<UserCircle2 className="h-4 w-4" />} label="Full name" value={user.name} />
          <div className="space-y-1">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Role</div>
            <Badge variant="outline" className="capitalize">
              {user.role}
            </Badge>
          </div>
          <InfoRow icon={<ShieldCheck className="h-4 w-4" />} label="Patient ID" value={user.patientId ?? "Not available"} />
        </CardContent>
      </Card>
    </div>
  )
}

function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="text-sm font-medium">{value}</div>
    </div>
  )
}

