"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useApp } from "@/lib/store"
import { MedLinkLogo } from "@/components/medlink-logo"
import { ThemeToggle } from "@/components/theme-toggle"

export default function LoginPage() {
  const { login } = useApp()
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const u = await login(email, password)
      if (!u) {
        toast.error("Sign in failed")
        return
      }
      toast.success(`Welcome, ${u.name}`)
      router.push(u.role === "patient" ? "/patient/dashboard" : "/dashboard")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign in failed"
      toast.error("Sign in failed", { description: msg })
    } finally {
      setLoading(false)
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
              telemedicine and inventory in one place. All in one secure, role-based platform built for public hospitals.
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
              <CardDescription>Use your hospital credentials.</CardDescription>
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
                <div className="flex items-center justify-center pt-1 text-sm">
                  <span className="text-muted-foreground">New clinic?</span>
                  <Link href="/register" className="ml-2 font-medium text-primary hover:underline">
                    Register here
                  </Link>
                </div>
              </form>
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

