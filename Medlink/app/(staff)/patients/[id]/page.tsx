"use client"

import { use, useEffect, useState } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { apiRequest } from "@/lib/api-client"

type PatientItem = {
  id: number
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: string
  phoneNumber?: string | null
  address?: string | null
  state?: string | null
  allergies?: string | null
  medicalHistory?: string | null
}

type TriageItem = {
  id: number
  priority?: string | null
  satsLevel?: string | null
  tewsScore?: number | null
  notes?: string | null
  createdAt: string
}

type PrescriptionItem = {
  id: number
  drugName: string
  dosage: string
  frequency: string
  status: string
}

type RecordItem = {
  id: number
  recordType: string
  title: string
  description?: string | null
  recordDate: string
}

type AppointmentItem = {
  id: number
  appointmentType: string
  scheduledTime: string
  status: string
  notes?: string | null
}

export default function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const patientId = Number(id)
  const [patient, setPatient] = useState<PatientItem | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [triage, setTriage] = useState<TriageItem | null>(null)
  const [rx, setRx] = useState<PrescriptionItem[]>([])
  const [recs, setRecs] = useState<RecordItem[]>([])
  const [apps, setApps] = useState<AppointmentItem[]>([])

  useEffect(() => {
    if (!Number.isFinite(patientId)) return
    let cancelled = false
    async function load() {
      try {
        const [p, t, rxs, records, appts] = await Promise.all([
          apiRequest<PatientItem>(`/api/patients/${patientId}`),
          apiRequest<TriageItem>(`/api/triage/${patientId}`).catch(() => null),
          apiRequest<PrescriptionItem[]>(`/api/prescriptions?patientId=${patientId}`),
          apiRequest<RecordItem[]>(`/api/medical-records?patientId=${patientId}`),
          apiRequest<AppointmentItem[]>(`/api/appointments?patientId=${patientId}`),
        ])
        if (cancelled) return
        setPatient(p)
        setTriage(t)
        setRx(rxs ?? [])
        setRecs(records ?? [])
        setApps(appts ?? [])
      } catch {}
      finally {
        if (!cancelled) setLoaded(true)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [patientId])

  if (!loaded) return null
  if (!patient) return notFound()

  const age = Math.floor((Date.now() - new Date(patient.dateOfBirth).getTime()) / (1000 * 60 * 60 * 24 * 365.25))

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link href="/patients">
            <ArrowLeft className="mr-1 h-4 w-4" /> Back to patients
          </Link>
        </Button>
      </div>
      <Card>
        <CardContent className="flex flex-col gap-4 p-6 md:flex-row md:items-start md:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full text-xl font-semibold text-white"
              style={{ background: "linear-gradient(135deg,#0F6382,#63B7D5)" }}
            >
              {patient.firstName[0]}
              {patient.lastName[0]}
            </div>
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-semibold">
                {patient.firstName} {patient.lastName}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>
                  {age} yrs · {patient.gender}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap gap-2">
                <Badge variant="outline">Patient #{patient.id}</Badge>
                {triage?.satsLevel && <Badge variant="secondary">SATS {triage.satsLevel}</Badge>}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-1">
            <InfoRow label="Phone" value={patient.phoneNumber || "—"} />
            <InfoRow label="Address" value={`${patient.address || "—"}, ${patient.state || "—"}`} />
            <InfoRow label="DOB" value={new Date(patient.dateOfBirth).toLocaleDateString()} />
          </div>
        </CardContent>
      </Card>

      {((patient.allergies || "").length > 0 || (patient.medicalHistory || "").length > 0) && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Allergies</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{patient.allergies || "No known allergies"}</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Medical history</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{patient.medicalHistory || "None recorded"}</CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="triage">Triage</TabsTrigger>
          <TabsTrigger value="prescriptions">Prescriptions ({rx.length})</TabsTrigger>
          <TabsTrigger value="records">Records ({recs.length})</TabsTrigger>
          <TabsTrigger value="appointments">Appointments ({apps.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Triage summary</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              {triage ? (
                <div className="space-y-1">
                  <p>Priority: {triage.priority || "N/A"}</p>
                  <p>SATS: {triage.satsLevel || "N/A"}</p>
                  <p>TEWS: {triage.tewsScore ?? "N/A"}</p>
                </div>
              ) : (
                <p className="text-muted-foreground">No triage assessment available.</p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Clinical note</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {triage?.notes || "No additional triage notes."}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="triage" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Triage details</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {triage ? JSON.stringify(triage) : "No triage details found."}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="prescriptions" className="mt-4 flex flex-col gap-3">
          {rx.length === 0 && <p className="text-sm text-muted-foreground">No prescriptions.</p>}
          {rx.map((r) => (
            <Card key={r.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{r.drugName}</CardTitle>
                <CardDescription>{r.status}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <div className="flex items-center justify-between rounded-md bg-secondary p-2 text-sm">
                  <span className="font-medium">{r.drugName}</span>
                  <span className="text-muted-foreground">
                    {r.dosage} · {r.frequency}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="records" className="mt-4 flex flex-col gap-3">
          {recs.length === 0 && <p className="text-sm text-muted-foreground">No records yet.</p>}
          {recs.map((r) => (
            <Card key={r.id}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{r.title}</CardTitle>
                    <CardDescription className="capitalize">
                      {r.recordType} · {new Date(r.recordDate).toLocaleDateString()}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{r.description || "—"}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="appointments" className="mt-4 flex flex-col gap-2">
          {apps.length === 0 && <p className="text-sm text-muted-foreground">No appointments.</p>}
          {apps.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-md border border-border p-3 text-sm">
              <div>
                <p className="font-medium">{a.appointmentType}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(a.scheduledTime).toLocaleString()}
                </p>
              </div>
              <Badge variant="outline" className="capitalize">
                {a.status}
              </Badge>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="truncate text-sm">{value}</p>
    </div>
  )
}


