"use client"

import { useApp } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { MessageSquare, Phone, TrendingDown, AlertCircle } from "lucide-react"
import { toast } from "sonner"

// Group adherence logs by prescription and compute compliance %.
function useAdherenceByPrescription() {
  const { adherence, prescriptions, patients } = useApp()
  const rows = prescriptions.map((rx) => {
    const logs = adherence.filter((a) => a.prescriptionId === rx.id)
    const total = logs.length
    const taken = logs.filter((a) => a.taken).length
    const pct = total === 0 ? 100 : Math.round((taken / total) * 100)
    const patient = patients.find((p) => p.id === rx.patientId)
    return { rx, patient, pct, total }
  })
  return rows
}

export default function AdherencePage() {
  const rows = useAdherenceByPrescription()

  const flagged = rows
    .filter((r) => r.patient && r.rx.status === "active" && r.pct < 80 && r.total > 0)
    .sort((a, b) => a.pct - b.pct)
  const active = rows.filter((r) => r.rx.status === "active" && r.total > 0)
  const avg = active.length
    ? Math.round(active.reduce((s, r) => s + r.pct, 0) / active.length)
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
            {flagged.map(({ rx, patient, pct }) => (
              <div
                key={rx.id}
                className="flex flex-col md:flex-row md:items-center gap-4 rounded-lg border border-border bg-card p-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <p className="font-medium truncate">
                      {patient!.firstName} {patient!.lastName}
                    </p>
                    <Badge variant="outline" className="text-xs">
                      {patient!.fileNumber}
                    </Badge>
                    {pct < 50 && (
                      <Badge variant="destructive" className="text-xs">
                        Critical
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {rx.medications.map((m) => m.name).join(", ")}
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
                    onClick={() => sendSMS(patient!.firstName)}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    SMS
                  </Button>
                  <Button size="sm" onClick={() => scheduleCall(patient!.firstName)}>
                    <Phone className="w-4 h-4 mr-2" />
                    Call
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
