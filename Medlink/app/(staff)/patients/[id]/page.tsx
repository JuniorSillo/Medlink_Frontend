"use client"

import { use } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SatsBadge } from "@/components/sats-badge"
import { TriageAssessmentForm } from "@/components/triage-assessment"
import { useApp } from "@/lib/store"
import { ArrowLeft, Phone, MapPin, Calendar, Shield, AlertTriangle, Activity } from "lucide-react"
import { format, formatDistanceToNow } from "date-fns"

export default function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { patients, triage, prescriptions, records, appointments } = useApp()
  const patient = patients.find((p) => p.id === id)
  if (!patient) return notFound()

  const t = triage.find((x) => x.patientId === patient.id)
  const rx = prescriptions.filter((r) => r.patientId === patient.id)
  const recs = records.filter((r) => r.patientId === patient.id)
  const apps = appointments.filter((a) => a.patientId === patient.id)
  const age = Math.floor((Date.now() - new Date(patient.dob).getTime()) / (1000 * 60 * 60 * 24 * 365.25))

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
                <span>{patient.fileNumber}</span>
                <span>·</span>
                <span>
                  {age} yrs · {patient.gender}
                </span>
                <span>·</span>
                <span className="font-mono text-xs">{patient.idNumber}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-2">
                <Badge variant="outline" className="capitalize">
                  {patient.status.replace("-", " ")}
                </Badge>
                <SatsBadge level={patient.currentSats} size="sm" />
                {patient.bloodType && <Badge variant="secondary">Blood: {patient.bloodType}</Badge>}
                {patient.medicalAidNumber && <Badge variant="secondary">{patient.medicalAidNumber}</Badge>}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-1">
            <InfoRow icon={Phone} label="Phone" value={patient.phone} />
            <InfoRow icon={MapPin} label="Address" value={`${patient.address}, ${patient.province}`} />
            <InfoRow icon={Calendar} label="Registered" value={format(new Date(patient.registeredAt), "PP")} />
          </div>
        </CardContent>
      </Card>

      {(patient.allergies.length > 0 || patient.chronicConditions.length > 0) && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <AlertTriangle className="h-4 w-4 text-destructive" /> Allergies
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {patient.allergies.length ? (
                patient.allergies.map((a) => (
                  <Badge key={a} variant="destructive">
                    {a}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">No known allergies</span>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm">
                <Shield className="h-4 w-4 text-primary" /> Chronic conditions
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {patient.chronicConditions.length ? (
                patient.chronicConditions.map((c) => (
                  <Badge key={c} variant="secondary">
                    {c}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">None recorded</span>
              )}
            </CardContent>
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
              <CardTitle className="text-base">Next of kin</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <p className="font-medium">{patient.nextOfKin.name}</p>
              <p className="text-muted-foreground">
                {patient.nextOfKin.relation} · {patient.nextOfKin.phone}
              </p>
            </CardContent>
          </Card>
          {t && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" /> Latest triage
                </CardTitle>
                <CardDescription>{formatDistanceToNow(new Date(t.performedAt), { addSuffix: true })}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Priority</span>
                  <SatsBadge level={t.level} />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">TEWS</span>
                  <span className="font-semibold">{t.tews}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <MiniStat label="BP" value={`${t.vitals.systolic}/${t.vitals.diastolic}`} />
                  <MiniStat label="HR" value={`${t.vitals.heartRate}`} />
                  <MiniStat label="RR" value={`${t.vitals.respiratoryRate}`} />
                  <MiniStat label="Temp" value={`${t.vitals.temperature}°`} />
                  <MiniStat label="SpO₂" value={`${t.vitals.spo2}%`} />
                  <MiniStat label="AVPU" value={t.vitals.avpu || "A"} />
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        <TabsContent value="triage" className="mt-4">
          <TriageAssessmentForm patient={patient} />
        </TabsContent>
        <TabsContent value="prescriptions" className="mt-4 flex flex-col gap-3">
          {rx.length === 0 && <p className="text-sm text-muted-foreground">No prescriptions.</p>}
          {rx.map((r) => (
            <Card key={r.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{r.diagnosis || "Prescription"}</CardTitle>
                <CardDescription>{format(new Date(r.prescribedAt), "PP")}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {r.medications.map((m, i) => (
                  <div key={i} className="flex items-center justify-between rounded-md bg-secondary p-2 text-sm">
                    <span className="font-medium">{m.name}</span>
                    <span className="text-muted-foreground">
                      {m.dose} · {m.frequency} · {m.duration}
                    </span>
                  </div>
                ))}
                {r.interactions && r.interactions.length > 0 && (
                  <div className="mt-1 rounded-md border border-amber-500/30 bg-amber-500/5 p-2 text-xs text-amber-700 dark:text-amber-300">
                    <p className="font-semibold">Drug interactions:</p>
                    <ul className="list-disc pl-4">
                      {r.interactions.map((i, k) => (
                        <li key={k}>{i}</li>
                      ))}
                    </ul>
                  </div>
                )}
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
                      {r.type.replace("-", " ")} · {format(new Date(r.date), "PP")}
                    </CardDescription>
                  </div>
                  {r.icd10 && <Badge variant="outline">ICD-10 {r.icd10}</Badge>}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{r.summary}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
        <TabsContent value="appointments" className="mt-4 flex flex-col gap-2">
          {apps.length === 0 && <p className="text-sm text-muted-foreground">No appointments.</p>}
          {apps.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-md border border-border p-3 text-sm">
              <div>
                <p className="font-medium">{a.reason}</p>
                <p className="text-xs text-muted-foreground">
                  {a.department} · {format(new Date(a.date), "PPp")}
                </p>
              </div>
              <Badge variant="outline" className="capitalize">
                {a.status.replace("-", " ")}
              </Badge>
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm">{value}</p>
      </div>
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-secondary p-2 text-center">
      <p className="text-[10px] uppercase text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  )
}
