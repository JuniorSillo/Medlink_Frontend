"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { useAuth } from "@/lib/store"
import { apiRequest } from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Pill, CheckCircle2 } from "lucide-react"

type PrescriptionItem = {
  id: number
  doctorId: number
  doctorName: string
  drugName: string
  dosage: string
  frequency: string
  duration?: string | null
  instructions?: string | null
  status: string
  createdAt: string
}

type AdherenceItem = {
  id: number
  prescriptionId: number
  drugName: string
  adherencePercentage: number | null
  status: string
}

export default function PatientPrescriptions() {
  const { user } = useAuth()
  const patientId = user?.patientId ? Number(user.patientId) : null

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<number | null>(null)
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>([])
  const [adherence, setAdherence] = useState<AdherenceItem[]>([])

  useEffect(() => {
    if (!patientId) return
    let cancelled = false

    async function load() {
      setLoading(true)
      try {
        const [rx, adh] = await Promise.all([
          apiRequest<PrescriptionItem[]>(`/api/prescriptions?patientId=${patientId}`),
          apiRequest<AdherenceItem[]>(`/api/adherence?patientId=${patientId}`),
        ])
        if (cancelled) return
        setPrescriptions(rx)
        setAdherence(adh)
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load prescriptions"
        toast.error("Failed to load prescriptions", { description: msg })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [patientId])

  if (!patientId) return null

  const mine = prescriptions
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const avgAdherence = useMemo(() => {
    if (!adherence.length) return 0
    const sum = adherence.reduce((acc, a) => acc + (a.adherencePercentage ?? 0), 0)
    return Math.round(sum / adherence.length)
  }, [adherence])

  const markTakenNow = async (adherenceId: number) => {
    setSaving(adherenceId)
    try {
      await apiRequest("/api/adherence/log", {
        method: "POST",
        body: {
          adherenceId,
          doseStatus: "Taken",
          logDate: new Date().toISOString(),
          notes: "Logged from patient portal",
        },
      })
      if (!patientId) return
      const adh = await apiRequest<AdherenceItem[]>(`/api/adherence?patientId=${patientId}`)
      setAdherence(adh)
      toast.success("Dose logged")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to log dose"
      toast.error("Failed to log dose", { description: msg })
    } finally {
      setSaving(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-3xl font-bold">My Prescriptions</h1>
        <p className="text-muted-foreground">Current and past medications</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Adherence Overview</CardTitle>
          <CardDescription>{avgAdherence}% average</CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={avgAdherence} className="h-2" />
          <div className="mt-4 space-y-2">
            {loading && <p className="text-sm text-muted-foreground">Loading adherence...</p>}
            {adherence.length === 0 && (
              <p className="text-sm text-muted-foreground">No adherence records yet.</p>
            )}
            {adherence.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-md border border-border p-3"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                  <div>
                    <div className="font-medium">{item.drugName}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.adherencePercentage ?? 0}% &middot; {item.status}
                    </div>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => markTakenNow(item.id)} disabled={saving === item.id}>
                  {saving === item.id ? "Saving..." : "Mark Taken"}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {loading && <p className="text-sm text-muted-foreground">Loading prescriptions...</p>}
        {mine.map((rx) => (
          <Card key={rx.id}>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5 text-primary" />
                  Prescription #{String(rx.id)}
                </CardTitle>
                <CardDescription>
                  {rx.doctorName} &middot; {new Date(rx.createdAt).toLocaleDateString("en-ZA")}
                </CardDescription>
              </div>
              <Badge variant={rx.status.toLowerCase() === "active" ? "default" : "secondary"}>{rx.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-md border border-border p-3">
                <div className="flex items-center justify-between">
                  <div className="font-medium">{rx.drugName}</div>
                  <Badge variant="outline">{rx.dosage}</Badge>
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {rx.frequency}
                  {rx.duration ? ` · for ${rx.duration}` : ""}
                </div>
                {rx.instructions && <div className="mt-1 text-xs text-muted-foreground">{rx.instructions}</div>}
              </div>
            </CardContent>
          </Card>
        ))}
        {!loading && mine.length === 0 && <p className="text-sm text-muted-foreground">No prescriptions found.</p>}
      </div>
    </div>
  )
}

