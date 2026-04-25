"use client"

import { useAuth, useApp } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import Link from "next/link"
import { Calendar, Pill, FileText, CreditCard,  Video, Heart, Activity, CheckCircle2, AlertCircle } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function PatientDashboard() {
  const { user } = useAuth()
  const { patients, appointments, prescriptions, adherence, records, reminders } = useApp()

  if (!user?.patientId) return null
  const patient = patients.find((p) => p.id === user.patientId)
  if (!patient) return null

  const myAppointments = appointments
    .filter((a) => a.patientId === patient.id && a.status === "scheduled")
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
  const nextAppt = myAppointments[0]

  const myRx = prescriptions.filter((r) => r.patientId === patient.id && r.status === "active")
  const myAdherence = adherence.filter((a) => a.patientId === patient.id)
  const adherenceRate = myAdherence.length
    ? Math.round((myAdherence.filter((a) => a.taken).length / myAdherence.length) * 100)
    : 0

  const myRecords = records
    .filter((r) => r.patientId === patient.id)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3)

  const activeReminders = reminders.filter((r) => r.patientId === patient.id && r.enabled)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-sans text-3xl font-bold text-balance">Welcome back, {patient.firstName}</h1>
          <p className="text-muted-foreground">
            File {patient.fileNumber} &middot; {patient.province}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/patient/symptom-checker">
              <Activity className="mr-2 h-4 w-4" />
              Check Symptoms
            </Link>
          </Button>
          <Button asChild>
            <Link href="/patient/telemedicine">
              <Video className="mr-2 h-4 w-4" />
              Start Consultation
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Next Appointment</CardDescription>
            <CardTitle className="text-2xl">
              {nextAppt ? formatDistanceToNow(new Date(nextAppt.date), { addSuffix: true }) : "None"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{nextAppt ? nextAppt.department : "Book a visit"}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Medications</CardDescription>
            <CardTitle className="text-2xl">{myRx.reduce((n, rx) => n + rx.medications.length, 0)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Pill className="h-4 w-4" />
              <span>{myRx.length} prescription(s)</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Adherence</CardDescription>
            <CardTitle className="text-2xl">{adherenceRate}%</CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={adherenceRate} className="h-2" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Chronic Conditions</CardDescription>
            <CardTitle className="text-2xl">{patient.chronicConditions.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {patient.chronicConditions.slice(0, 2).map((c) => (
                <Badge key={c} variant="secondary" className="text-xs">
                  {c}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Today&apos;s Medication Schedule</CardTitle>
            <CardDescription>Automated SMS reminders for your treatment plan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeReminders.length === 0 && (
                <p className="text-sm text-muted-foreground">No active reminders set.</p>
              )}
              {activeReminders.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-md border border-border bg-card p-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Pill className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-medium">{r.medication}</div>
                      <div className="text-xs text-muted-foreground">
                        {r.dose} &middot; {r.times.join(", ")}
                      </div>
                    </div>
                  </div>
                  <Badge variant="outline" className="gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    SMS on
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Health Alerts</CardTitle>
            <CardDescription>Things to watch out for</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {patient.allergies.length > 0 && (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
                <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  Allergies
                </div>
                <div className="mt-1 text-xs text-foreground">{patient.allergies.join(", ")}</div>
              </div>
            )}
            <div className="rounded-md border border-border p-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Heart className="h-4 w-4 text-primary" />
                Blood type
              </div>
              <div className="mt-1 text-xs text-muted-foreground">{patient.bloodType || "Unknown"}</div>
            </div>
            {adherenceRate < 70 && (
              <div className="rounded-md border border-chart-4/40 bg-chart-4/10 p-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <AlertCircle className="h-4 w-4 text-chart-4" />
                  Low adherence
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  Try to take your medication on time to improve outcomes.
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Records</CardTitle>
            <CardDescription>Your latest medical history</CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/patient/records">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {myRecords.length === 0 && <p className="text-sm text-muted-foreground">No records yet.</p>}
            {myRecords.map((r) => (
              <div key={r.id} className="flex items-start gap-3 rounded-md border border-border p-3">
                <FileText className="mt-0.5 h-5 w-5 text-primary" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{r.title}</div>
                    <Badge variant="outline" className="text-xs">
                      {r.type}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">{r.summary}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {new Date(r.date).toLocaleDateString("en-ZA")} &middot; {r.icd10 || "—"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
