"use client"

import { useApp, useAuth } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Pill, CheckCircle2, Circle, AlertTriangle } from "lucide-react"

export default function PatientPrescriptions() {
  const { user } = useAuth()
  const { prescriptions, adherence, toggleAdherence, users } = useApp()

  if (!user?.patientId) return null
  const mine = prescriptions
    .filter((r) => r.patientId === user.patientId)
    .sort((a, b) => new Date(b.prescribedAt).getTime() - new Date(a.prescribedAt).getTime())

  const doctorName = (id: string) => users.find((u) => u.id === id)?.name || "Dr. —"

  const today = new Date().toISOString().slice(0, 10)
  const todayLogs = adherence.filter((a) => a.patientId === user.patientId && a.date.slice(0, 10) === today)
  const todayRate = todayLogs.length
    ? Math.round((todayLogs.filter((a) => a.taken).length / todayLogs.length) * 100)
    : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-3xl font-bold">My Prescriptions</h1>
        <p className="text-muted-foreground">Current and past medications</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s Adherence</CardTitle>
          <CardDescription>{todayRate}% complete</CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={todayRate} className="h-2" />
          <div className="mt-4 space-y-2">
            {todayLogs.length === 0 && (
              <p className="text-sm text-muted-foreground">No scheduled doses today.</p>
            )}
            {todayLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-md border border-border p-3"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleAdherence(log.id)}
                    className="text-primary"
                    aria-label={log.taken ? "Mark as not taken" : "Mark as taken"}
                  >
                    {log.taken ? (
                      <CheckCircle2 className="h-6 w-6" />
                    ) : (
                      <Circle className="h-6 w-6 text-muted-foreground" />
                    )}
                  </button>
                  <div>
                    <div className="font-medium">{log.medication}</div>
                    <div className="text-xs text-muted-foreground">Scheduled {log.scheduledTime}</div>
                  </div>
                </div>
                {log.taken ? (
                  <Badge className="bg-chart-2 text-background">Taken</Badge>
                ) : (
                  <Badge variant="outline">Pending</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {mine.map((rx) => (
          <Card key={rx.id}>
            <CardHeader className="flex flex-row items-start justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5 text-primary" />
                  Prescription #{rx.id.slice(-4).toUpperCase()}
                </CardTitle>
                <CardDescription>
                  {doctorName(rx.prescribedBy)} &middot; {new Date(rx.prescribedAt).toLocaleDateString("en-ZA")}
                </CardDescription>
              </div>
              <Badge variant={rx.status === "active" ? "default" : "secondary"}>{rx.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              {rx.diagnosis && (
                <div className="text-sm">
                  <span className="text-muted-foreground">Diagnosis:</span> {rx.diagnosis}
                </div>
              )}
              {rx.interactions && rx.interactions.length > 0 && (
                <div className="flex items-start gap-2 rounded-md border border-chart-4/40 bg-chart-4/10 p-3 text-sm">
                  <AlertTriangle className="mt-0.5 h-4 w-4 text-chart-4" />
                  <div>
                    <div className="font-medium">Interaction notes</div>
                    <ul className="ml-4 list-disc text-muted-foreground">
                      {rx.interactions.map((i) => (
                        <li key={i}>{i}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                {rx.medications.map((m, i) => (
                  <div key={i} className="rounded-md border border-border p-3">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{m.name}</div>
                      <Badge variant="outline">{m.dose}</Badge>
                    </div>
                    <div className="mt-1 text-sm text-muted-foreground">
                      {m.frequency} &middot; for {m.duration}
                    </div>
                    {m.instructions && <div className="mt-1 text-xs text-muted-foreground">{m.instructions}</div>}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Request refill
                </Button>
                <Button variant="ghost" size="sm">
                  Download PDF
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
