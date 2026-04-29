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

export default function RegisterPage() {
  const { registerClinic } = useApp()
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: "",
    type: "Primary Care",
    address: "",
    province: "",
    phone: "",
    email: "",
    hpcsaNumber: "",
    popiaAccepted: false,

    adminFirstName: "",
    adminLastName: "",
    adminEmail: "",
    adminPassword: "",
    adminPhone: "",
  })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.popiaAccepted) {
      toast.error("POPIA acceptance required", { description: "Please confirm you accept POPIA to register." })
      return
    }

    setLoading(true)
    try {
      const u = await registerClinic(form)
      if (!u) {
        toast.error("Registration failed")
        return
      }
      toast.success(`Clinic registered. Welcome, ${u.name}`)
      router.push(u.role === "patient" ? "/patient/dashboard" : "/dashboard")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Registration failed"
      toast.error("Registration failed", { description: msg })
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

      <div className="relative mx-auto grid min-h-screen max-w-3xl grid-cols-1 gap-8 px-4 py-10 lg:items-center">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-3">
            <MedLinkLogo className="scale-110" />
            <h1 className="text-balance text-3xl font-bold tracking-tight text-foreground">Register your clinic</h1>
            <p className="text-sm text-muted-foreground">
              This registers a clinic and creates the first admin account (required for staff onboarding).
            </p>
            <Link href="/login" className="pt-2 text-sm font-medium text-primary hover:underline">
              Back to sign in
            </Link>
          </div>

          <Card className="mt-2 w-full border-border shadow-lg lg:mt-0">
            <CardHeader>
              <CardTitle>Clinic + Admin Registration</CardTitle>
              <CardDescription>Fill in the details exactly as provided to your clinic authority.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={submit} className="grid grid-cols-1 gap-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="name">Clinic name</Label>
                    <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="type">Clinic type</Label>
                    <Input id="type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} required />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="province">Province</Label>
                    <Input id="province" value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })} />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="phone">Clinic phone</Label>
                    <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="hpcsaNumber">HPCSA number</Label>
                    <Input
                      id="hpcsaNumber"
                      value={form.hpcsaNumber}
                      onChange={(e) => setForm({ ...form, hpcsaNumber: e.target.value })}
                    />
                  </div>

                  <div className="flex flex-col gap-2 md:col-span-2">
                    <Label htmlFor="email">Clinic email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="adminFirstName">Admin first name</Label>
                    <Input
                      id="adminFirstName"
                      value={form.adminFirstName}
                      onChange={(e) => setForm({ ...form, adminFirstName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="adminLastName">Admin last name</Label>
                    <Input
                      id="adminLastName"
                      value={form.adminLastName}
                      onChange={(e) => setForm({ ...form, adminLastName: e.target.value })}
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="adminEmail">Admin email</Label>
                    <Input
                      id="adminEmail"
                      type="email"
                      value={form.adminEmail}
                      onChange={(e) => setForm({ ...form, adminEmail: e.target.value })}
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="adminPhone">Admin phone (optional)</Label>
                    <Input
                      id="adminPhone"
                      value={form.adminPhone}
                      onChange={(e) => setForm({ ...form, adminPhone: e.target.value })}
                    />
                  </div>

                  <div className="flex flex-col gap-2 md:col-span-2">
                    <Label htmlFor="adminPassword">Admin password</Label>
                    <Input
                      id="adminPassword"
                      type="password"
                      value={form.adminPassword}
                      onChange={(e) => setForm({ ...form, adminPassword: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <input
                    id="popia"
                    type="checkbox"
                    checked={form.popiaAccepted}
                    onChange={(e) => setForm({ ...form, popiaAccepted: e.target.checked })}
                    className="mt-1 h-4 w-4"
                  />
                  <div className="flex flex-col">
                    <Label htmlFor="popia" className="cursor-pointer">
                      I accept POPIA
                    </Label>
                    <p className="text-xs text-muted-foreground">Required to register a clinic (POPIA must be accepted).</p>
                  </div>
                </div>

                <Button type="submit" disabled={loading} style={{ background: "#0F6382" }}>
                  {loading ? "Registering..." : "Register clinic"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}


