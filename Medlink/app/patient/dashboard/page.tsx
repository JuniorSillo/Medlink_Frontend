"use client"

import { useMemo, useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { formatDistanceToNow } from "date-fns"
import { Activity, AlertCircle, Calendar, CheckCircle2, FileText, Heart, Pill, Video } from "lucide-react"
import { apiRequest } from "@/lib/api-client"
import { useAuth } from "@/lib/store"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

type PatientProfileApi = {
  firstName: string
  state?: string | null
  allergies?: string | null
  medicalHistory?: string | null
}

type AppointmentApi = {
  id: number
  scheduledTime: string
  status: string
  appointmentType: string
  doctorName: string
  notes?: string | null
}

type PrescriptionApi = {
  id: number
  status: string
  createdAt: string
  drugName: string
  dosage: string
  frequency: string
  duration?: string | null
  instructions?: string | null
}

type AdherenceApi = { adherencePercentage: number | null }

type RecordApi = {
  id: number
  recordType: string
  title: string
  description?: string | null
  recordDate: string
}

type NotificationApi = {
  notificationType: string
  content: string
}

export default function PatientDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)

  const [profile, setProfile] = useState<{
    firstName: string
    province: string
    allergies: string[]
    medicalHistory?: string | null
  } | null>(null)

  const [appointments, setAppointments] = useState<AppointmentApi[]>([])

  const [prescriptions, setPrescriptions] = useState<PrescriptionApi[]>([])

  const [adherence, setAdherence] = useState<AdherenceApi[]>([])

  const [records, setRecords] = useState<RecordApi[]>([])

  const [medicationReminders, setMedicationReminders] = useState<Array<{ content: string }>>([])

  const patientId = user?.patientId ? Number(user.patientId) : null

  useEffect(() => {
    if (!patientId) return

    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const patientProfile = await apiRequest<PatientProfileApi>(`/api/patients/${patientId}`)

        const allergies =
          typeof patientProfile?.allergies === "string"
            ? patientProfile.allergies.split(/[,;]+/g).map((s: string) => s.trim()).filter(Boolean)
            : []

        if (cancelled) return

        setProfile({
          firstName: patientProfile.firstName,
          province: patientProfile.state ?? "",
          allergies,
          medicalHistory: patientProfile.medicalHistory ?? null,
        })

        const appts = await apiRequest<AppointmentApi[]>(`/api/appointments?patientId=${patientId}`)
        if (!cancelled) setAppointments(appts)

        const rx = await apiRequest<PrescriptionApi[]>(`/api/prescriptions?patientId=${patientId}&status=Active`)
        if (!cancelled) setPrescriptions(rx)

        const adh = await apiRequest<AdherenceApi[]>(`/api/adherence?patientId=${patientId}`)
        if (!cancelled) setAdherence(adh)

        const recs = await apiRequest<RecordApi[]>(`/api/medical-records?patientId=${patientId}`)
        if (!cancelled) {
          recs.sort((a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime())
          setRecords(recs.slice(0, 3))
        }

        // MedicationReminder notifications contain the delivered reminder content.
        const notifications = await apiRequest<NotificationApi[]>(`/api/notifications?limit=50&isRead=false`)
        if (!cancelled) {
          const medication = notifications.filter((n) => n.notificationType === "MedicationReminder")
          setMedicationReminders(medication.slice(0, 6).map((n) => ({ content: n.content as string })))
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load patient dashboard"
        toast.error("Failed to load patient dashboard", { description: msg })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [patientId])

  const nextAppt = useMemo(() => {
    const upcoming = appointments
      .filter((a) => {
        const s = a.status?.toLowerCase?.() ?? ""
        return s === "scheduled" || s === "confirmed" || s === "inprogress" || s === "in-progress"
      })
      .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())

    return upcoming[0] ?? null
  }, [appointments])

  const adherenceRate = useMemo(() => {
    if (!adherence.length) return 0
    const sum = adherence.reduce((acc, a) => acc + (a.adherencePercentage ?? 0), 0)
    return Math.round(sum / adherence.length)
  }, [adherence])

  const chronicConditionsCount = useMemo(() => {
    const mh = profile?.medicalHistory
    if (!mh) return 0
    return mh.split(/[,;]+/g).map((s) => s.trim()).filter(Boolean).length
  }, [profile?.medicalHistory])

  const chronicConditionBadges = useMemo(() => {
    const mh = profile?.medicalHistory
    if (!mh) return []
    return mh.split(/[,;]+/g).map((s) => s.trim()).filter(Boolean).slice(0, 2)
  }, [profile?.medicalHistory])

  if (!patientId) return null

  return (
    <div className="space-y-6">
      {loading && (
        <div className="flex items-center justify-center py-10">
          <p className="text-sm text-muted-foreground">Loading your dashboard...</p>
        </div>
      )}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-sans text-3xl font-bold text-balance">
            Welcome back, {profile?.firstName ?? "Patient"}
          </h1>
          <p className="text-muted-foreground">
            {profile?.province ? profile.province : "—"}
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
              {nextAppt ? formatDistanceToNow(new Date(nextAppt.scheduledTime), { addSuffix: true }) : "None"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{nextAppt ? nextAppt.appointmentType : "Book a visit"}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Medications</CardDescription>
            <CardTitle className="text-2xl">{prescriptions.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Pill className="h-4 w-4" />
              <span>{prescriptions.length} prescription(s)</span>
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
            <CardTitle className="text-2xl">{chronicConditionsCount}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1">
              {chronicConditionBadges.length ? (
                chronicConditionBadges.map((c) => (
                  <Badge key={c} variant="secondary" className="text-xs">
                    {c}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">—</span>
              )}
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
              {medicationReminders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No medication reminders right now.</p>
              ) : (
                medicationReminders.map((r, idx) => (
                  <div
                    key={`${idx}-${r.content}`}
                    className="flex items-center justify-between rounded-md border border-border bg-card p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Pill className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-medium">Medication reminder</div>
                        <div className="text-xs text-muted-foreground">{r.content}</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      SMS
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Health Alerts</CardTitle>
            <CardDescription>Things to watch out for</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {profile?.allergies?.length ? (
              <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3">
                <div className="flex items-center gap-2 text-sm font-medium text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  Allergies
                </div>
                <div className="mt-1 text-xs text-foreground">{profile.allergies.join(", ")}</div>
              </div>
            ) : null}
            <div className="rounded-md border border-border p-3">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Heart className="h-4 w-4 text-primary" />
                Blood type
              </div>
              <div className="mt-1 text-xs text-muted-foreground">Unknown</div>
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
            {records.length === 0 ? (
              <p className="text-sm text-muted-foreground">No records yet.</p>
            ) : (
              records.map((r) => (
                <div key={r.id} className="flex items-start gap-3 rounded-md border border-border p-3">
                  <FileText className="mt-0.5 h-5 w-5 text-primary" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{r.title}</div>
                      <Badge variant="outline" className="text-xs">
                        {r.recordType}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">{r.description ?? "—"}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {new Date(r.recordDate).toLocaleDateString("en-ZA")}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

