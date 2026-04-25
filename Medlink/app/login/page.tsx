"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useApp } from "@/lib/store"
import { MedLinkLogo } from "@/components/medlink-logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { Activity, Stethoscope, UserCog, UserRound, Users } from "lucide-react"
import type { Role } from "@/lib/types"

const ROLE_DEMO: { role: Role; email: string; title: string; desc: string; icon: any }[] = [
  { role: "receptionist", email: "lerato.m@medlink.gov.za", title: "Receptionist", desc: "Register & check-in", icon: UserRound },
  { role: "nurse", email: "n.khumalo@medlink.gov.za", title: "Nurse", desc: "Triage & vitals", icon: Activity },
  { role: "doctor", email: "s.ndlovu@medlink.gov.za", title: "Doctor", desc: "Consults & prescriptions", icon: Stethoscope },
  { role: "admin", email: "admin@medlink.gov.za", title: "Admin", desc: "Audit & analytics", icon: UserCog },
  { role: "patient", email: "thabo.sithole@example.com", title: "Patient", desc: "Personal portal", icon: Users },
]

export default function LoginPage() {
  const { login } = useApp()
  const router = useRouter()
  const [email, setEmail] = useState("n.khumalo@medlink.gov.za")
  const [password, setPassword] = useState("demo1234")
  const [loading, setLoading] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      const u = login(email)
      setLoading(false)
      if (!u) {
        toast.error("Invalid credentials", { description: "Try one of the demo accounts below." })
        return
      }
      toast.success(`Welcome, ${u.name}`)
      router.push(u.role === "patient" ? "/patient/dashboard" : "/dashboard")
    }, 400)
  }

  const quickLogin = (r: Role, demoEmail: string) => {
    setEmail(demoEmail)
    const u = login(demoEmail, r)
    if (u) {
      toast.success(`Signed in as ${u.name}`)
      router.push(u.role === "patient" ? "/patient/dashboard" : "/dashboard")
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div
        className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 10%, rgba(15,99,130,0.15), transparent 40%), radial-gradient(circle at 80% 30%, rgba(99,183,213,0.18), transparent 45%)",
        }}
        aria-hidden
      />
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="relative mx-auto grid min-h-screen max-w-6xl grid-cols-1 gap-8 px-4 py-10 lg:grid-cols-2 lg:items-center">
        <div className="hidden lg:flex flex-col gap-6">
          <MedLinkLogo className="scale-110" />
          <div>
            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground">
              The operating system for South African public healthcare.
            </h1>
            <p className="mt-4 text-pretty text-muted-foreground leading-relaxed">
              Triage patients with the South African Triage Scale, manage EMR, prescriptions, appointments,
              telemedicine and inventory — all in one secure, role-based platform built for public hospitals.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Feature title="SATS Triage" desc="TEWS scoring with discriminator logic" />
            <Feature title="Electronic Medical Records" desc="POPIA-aligned clinical records" />
            <Feature title="Drug Interaction Checks" desc="Real-time prescribing safety" />
            <Feature title="Telemedicine" desc="Reach rural clinics remotely" />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="lg:hidden">
            <MedLinkLogo />
          </div>
          <Card className="border-border shadow-lg">
            <CardHeader>
              <CardTitle>Sign in to MedLink</CardTitle>
              <CardDescription>Use your hospital credentials or a demo account below.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={submit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Quick demo access</CardTitle>
              <CardDescription>Explore the system as any role.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ROLE_DEMO.map((r) => {
                const Icon = r.icon
                return (
                  <button
                    key={r.role}
                    onClick={() => quickLogin(r.role, r.email)}
                    className="group flex items-center gap-3 rounded-md border border-border bg-card p-3 text-left transition-colors hover:bg-secondary"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{r.title}</span>
                      <span className="text-xs text-muted-foreground">{r.desc}</span>
                    </div>
                  </button>
                )
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-md border border-border bg-card/50 p-3">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  )
}
