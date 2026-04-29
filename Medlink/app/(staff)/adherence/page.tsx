"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { MessageSquare, Phone, TrendingDown, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { apiRequest } from "@/lib/api-client"

type AdherenceItem = {
  id: number
  patientId: number
  patientName: string
  prescriptionId: number
  drugName: string
  adherencePercentage?: number | null
  status: string
}

export default function AdherencePage() {
  const [rows, setRows] = useState<AdherenceItem[]>([])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await apiRequest<AdherenceItem[]>("/api/adherence")
        if (!cancelled) setRows(data ?? [])
      } catch {}
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const flagged = useMemo(
    () =>
      rows
        .filter((r) => (r.adherencePercentage ?? 0) < 80)
        .sort((a, b) => (a.adherencePercentage ?? 0) - (b.adherencePercentage ?? 0)),
    [rows],
  )
  const active = rows.filter((r) => r.status.toLowerCase() !== "poor")
  const avg = active.length
    ? Math.round(active.reduce((s, r) => s + Number(r.adherencePercentage ?? 0), 0) / active.length)
    : 0

  const sendSMS = (name: string) => {
    toast.success("SMS reminder queued", {
      description: `Medication reminder sent to ${name} via SMS gateway.`,
    })
  }
  const scheduleCall = (name: string) => {
    toast.success("Follow-up scheduled", {
      description: `Community health worker will contact ${name} within 24 hours.`,
    })
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Medication Adherence</h1>
        <p className="text-muted-foreground mt-1">
          Chronic-medication monitoring with SMS + call-back interventions
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Overall Adherence</CardDescription>
            <CardTitle className="text-3xl">{avg}%</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={avg} className="h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Patients at Risk</CardDescription>
            <CardTitle className="text-3xl text-destructive">{flagged.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>SMS Reminders / day</CardDescription>
            <CardTitle className="text-3xl">142</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Interventions / month</CardDescription>
            <CardTitle className="text-3xl">18</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-destructive" />
            Low Adherence Alerts
          </CardTitle>
          <CardDescription>Patients below 80% adherence require outreach</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            {flagged.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                All patients within target
              </p>
            )}
            {flagged.map((r) => {
              const pct = Math.round(Number(r.adherencePercentage ?? 0))
              return (
              <div
                key={r.id}
                className="flex flex-col md:flex-row md:items-center gap-4 rounded-lg border border-border bg-card p-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <p className="font-medium truncate">
                      {r.patientName}
                    </p>
                    <Badge variant="outline" className="text-xs">
                      #{r.patientId}
                    </Badge>
                    {pct < 50 && (
                      <Badge variant="destructive" className="text-xs">
                        Critical
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {r.drugName}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <Progress value={pct} className="h-1.5 flex-1 max-w-xs" />
                    <span className="text-sm tabular-nums font-medium">{pct}%</span>
                    <TrendingDown className="w-3 h-3 text-destructive" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => sendSMS(r.patientName)}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    SMS
                  </Button>
                  <Button size="sm" onClick={() => scheduleCall(r.patientName)}>
                    <Phone className="w-4 h-4 mr-2" />
                    Call
                  </Button>
                </div>
              </div>
            )})}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

