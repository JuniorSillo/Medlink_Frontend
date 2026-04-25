"use client"

import { useApp, useAuth } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { FileText, Beaker, Scan, Stethoscope, ClipboardList } from "lucide-react"

export default function PatientRecords() {
  const { user } = useAuth()
  const { records, triage, patients, users } = useApp()

  if (!user?.patientId) return null
  const patient = patients.find((p) => p.id === user.patientId)
  const mine = records
    .filter((r) => r.patientId === user.patientId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const myTriage = triage
    .filter((t) => t.patientId === user.patientId)
    .sort((a, b) => new Date(b.performedAt).getTime() - new Date(a.performedAt).getTime())

  const iconFor = (type: string) => {
    if (type === "lab-result") return <Beaker className="h-4 w-4" />
    if (type === "imaging") return <Scan className="h-4 w-4" />
    if (type === "consultation") return <Stethoscope className="h-4 w-4" />
    if (type === "surgery") return <ClipboardList className="h-4 w-4" />
    return <FileText className="h-4 w-4" />
  }

  const doctorName = (id: string) => users.find((u) => u.id === id)?.name || "—"

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-3xl font-bold">Medical Records</h1>
        <p className="text-muted-foreground">Your complete health history</p>
      </div>

      {patient && (
        <Card>
          <CardHeader>
            <CardTitle>Patient Summary</CardTitle>
            <CardDescription>Key clinical information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <div className="text-xs uppercase text-muted-foreground">Name</div>
                <div className="font-medium">
                  {patient.firstName} {patient.lastName}
                </div>
                <div className="text-sm text-muted-foreground">File {patient.fileNumber}</div>
              </div>
              <div>
                <div className="text-xs uppercase text-muted-foreground">Blood Type</div>
                <div className="font-medium">{patient.bloodType || "Unknown"}</div>
                <div className="text-sm text-muted-foreground">{patient.gender}</div>
              </div>
              <div>
                <div className="text-xs uppercase text-muted-foreground">Chronic</div>
                <div className="flex flex-wrap gap-1">
                  {patient.chronicConditions.length === 0 ? (
                    <span className="text-sm text-muted-foreground">None</span>
                  ) : (
                    patient.chronicConditions.map((c) => (
                      <Badge key={c} variant="secondary" className="text-xs">
                        {c}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase text-muted-foreground">Allergies</div>
                <div className="flex flex-wrap gap-1">
                  {patient.allergies.length === 0 ? (
                    <span className="text-sm text-muted-foreground">None</span>
                  ) : (
                    patient.allergies.map((a) => (
                      <Badge key={a} variant="outline" className="border-destructive/50 text-destructive text-xs">
                        {a}
                      </Badge>
                    ))
                  )}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase text-muted-foreground">Next of kin</div>
                <div className="font-medium">{patient.nextOfKin.name}</div>
                <div className="text-sm text-muted-foreground">
                  {patient.nextOfKin.relation} &middot; {patient.nextOfKin.phone}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase text-muted-foreground">Medical Aid</div>
                <div className="font-medium">{patient.medicalAidNumber || "Self-pay"}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="consultation">Consultations</TabsTrigger>
          <TabsTrigger value="lab-result">Labs</TabsTrigger>
          <TabsTrigger value="imaging">Imaging</TabsTrigger>
          <TabsTrigger value="triage">Triage</TabsTrigger>
        </TabsList>
        {(["all", "consultation", "lab-result", "imaging"] as const).map((t) => (
          <TabsContent key={t} value={t} className="space-y-3">
            {(t === "all" ? mine : mine.filter((r) => r.type === t)).map((r) => (
              <Card key={r.id}>
                <CardContent className="flex items-start gap-3 p-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                    {iconFor(r.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{r.title}</div>
                      <Badge variant="outline">{r.type}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">{r.summary}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {new Date(r.date).toLocaleDateString("en-ZA")} &middot; {doctorName(r.doctorId)}
                      {r.icd10 ? ` · ICD-10 ${r.icd10}` : ""}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        ))}
        <TabsContent value="triage" className="space-y-3">
          {myTriage.length === 0 && <p className="text-sm text-muted-foreground">No triage history.</p>}
          {myTriage.map((t) => (
            <Card key={t.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="font-medium">Triage assessment</div>
                  <Badge className={`sats-${t.level}`}>
                    SATS {t.level.toUpperCase()} — TEWS {t.tews}
                  </Badge>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-sm md:grid-cols-6">
                  <div>
                    <div className="text-xs text-muted-foreground">BP</div>
                    {t.vitals.systolic}/{t.vitals.diastolic}
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">HR</div>
                    {t.vitals.heartRate}
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">RR</div>
                    {t.vitals.respiratoryRate}
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Temp</div>
                    {t.vitals.temperature}
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">SpO₂</div>
                    {t.vitals.spo2}%
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground">Pain</div>
                    {t.vitals.painScore ?? "—"}/10
                  </div>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {new Date(t.performedAt).toLocaleString("en-ZA")}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  )
}
