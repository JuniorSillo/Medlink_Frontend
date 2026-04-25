"use client"

import { useMemo, useState } from "react"
import { Activity, HeartPulse, Thermometer, Wind, Droplet, Gauge } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { SATS_INFO, assessTriage, RED_DISCRIMINATORS, ORANGE_DISCRIMINATORS, YELLOW_DISCRIMINATORS, GREEN_DISCRIMINATORS } from "@/lib/sats"
import { useApp } from "@/lib/store"
import type { Patient, TriageAssessment } from "@/lib/types"
import { toast } from "sonner"
import { SatsBadge } from "./sats-badge"

export function TriageAssessmentForm({ patient, onDone }: { patient: Patient; onDone?: () => void }) {
  const { addTriage, currentUser } = useApp()

  const [systolic, setSystolic] = useState(120)
  const [diastolic, setDiastolic] = useState(80)
  const [heartRate, setHeartRate] = useState(78)
  const [rr, setRR] = useState(16)
  const [temp, setTemp] = useState(36.8)
  const [spo2, setSpo2] = useState(98)
  const [glucose, setGlucose] = useState<number | "">("")
  const [avpu, setAvpu] = useState<"A" | "V" | "P" | "U">("A")
  const [mobility, setMobility] = useState<"walking" | "stretcher" | "immobile">("walking")
  const [trauma, setTrauma] = useState(false)
  const [pain, setPain] = useState(0)
  const [discriminators, setDiscriminators] = useState<string[]>([])
  const [notes, setNotes] = useState("")

  const vitals = {
    recordedAt: new Date().toISOString(),
    systolic,
    diastolic,
    heartRate,
    respiratoryRate: rr,
    temperature: temp,
    spo2,
    bloodGlucose: typeof glucose === "number" ? glucose : undefined,
    avpu,
    mobility,
    trauma,
    painScore: pain,
  }

  const { tews, level } = useMemo(() => assessTriage(vitals, discriminators), [
    systolic,
    diastolic,
    heartRate,
    rr,
    temp,
    spo2,
    avpu,
    mobility,
    trauma,
    pain,
    discriminators,
  ])
  const info = SATS_INFO[level]

  const toggleDisc = (d: string) =>
    setDiscriminators((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))

  const save = () => {
    const t: TriageAssessment = {
      id: `t-${Date.now()}`,
      patientId: patient.id,
      performedBy: currentUser?.id || "u-n1",
      performedAt: new Date().toISOString(),
      vitals,
      tews,
      level,
      discriminators,
      notes,
    }
    addTriage(t)
    toast.success(`${patient.firstName} triaged ${info.label}`, { description: `TEWS ${tews}` })
    onDone?.()
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" /> Vital signs
            </CardTitle>
            <CardDescription>Measure and record all vital signs for SATS assessment.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <VitalInput icon={Gauge} label="Systolic BP (mmHg)" value={systolic} onChange={setSystolic} min={50} max={260} />
            <VitalInput icon={Gauge} label="Diastolic BP (mmHg)" value={diastolic} onChange={setDiastolic} min={30} max={160} />
            <VitalInput icon={HeartPulse} label="Heart rate (bpm)" value={heartRate} onChange={setHeartRate} min={20} max={220} />
            <VitalInput icon={Wind} label="Respiratory rate" value={rr} onChange={setRR} min={5} max={60} />
            <VitalInput icon={Thermometer} label="Temperature (°C)" value={temp} onChange={setTemp} min={30} max={43} step={0.1} />
            <VitalInput icon={Droplet} label="SpO₂ (%)" value={spo2} onChange={setSpo2} min={50} max={100} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Clinical assessment</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label>AVPU</Label>
              <Select value={avpu} onValueChange={(v) => setAvpu(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">A – Alert</SelectItem>
                  <SelectItem value="V">V – Voice</SelectItem>
                  <SelectItem value="P">P – Pain</SelectItem>
                  <SelectItem value="U">U – Unresponsive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Mobility</Label>
              <Select value={mobility} onValueChange={(v) => setMobility(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="walking">Walking</SelectItem>
                  <SelectItem value="stretcher">On stretcher</SelectItem>
                  <SelectItem value="immobile">Immobile</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pain">Pain score (0-10)</Label>
              <Input
                id="pain"
                type="number"
                value={pain}
                min={0}
                max={10}
                onChange={(e) => setPain(Math.max(0, Math.min(10, Number(e.target.value))))}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="glu">Glucose (mmol/L) — optional</Label>
              <Input
                id="glu"
                type="number"
                value={glucose}
                step={0.1}
                onChange={(e) => setGlucose(e.target.value === "" ? "" : Number(e.target.value))}
              />
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={trauma} onCheckedChange={(v) => setTrauma(v === true)} /> Major trauma present
              </label>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Discriminators</CardTitle>
            <CardDescription>Tick all that apply. Red discriminators override TEWS.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <DiscriminatorGroup label="Red (Emergency)" color="#d64545" items={RED_DISCRIMINATORS} selected={discriminators} onToggle={toggleDisc} />
            <DiscriminatorGroup label="Orange (Very urgent)" color="#f08c2e" items={ORANGE_DISCRIMINATORS} selected={discriminators} onToggle={toggleDisc} />
            <DiscriminatorGroup label="Yellow (Urgent)" color="#e4b400" items={YELLOW_DISCRIMINATORS} selected={discriminators} onToggle={toggleDisc} />
            <DiscriminatorGroup label="Green (Routine)" color="#2e9e5a" items={GREEN_DISCRIMINATORS} selected={discriminators} onToggle={toggleDisc} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Clinical notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Presenting complaint, relevant history, observations..." />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card className="sticky top-4">
          <CardHeader className="pb-2">
            <CardDescription>SATS outcome</CardDescription>
            <CardTitle className="text-base">Triage Early Warning Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div
              className="flex flex-col items-center justify-center gap-1 rounded-lg py-6 text-white"
              style={{ background: info.hex, color: level === "yellow" ? "#111" : "#fff" }}
            >
              <span className="text-xs uppercase tracking-widest opacity-80">Priority</span>
              <span className="text-3xl font-bold">{info.label}</span>
              <span className="text-xs opacity-90">Target: {info.target}</span>
            </div>
            <div className="flex items-center justify-between rounded-md bg-secondary p-3 text-sm">
              <span className="text-muted-foreground">TEWS score</span>
              <span className="text-2xl font-bold text-foreground">{tews}</span>
            </div>
            <div className="flex flex-col gap-1 text-xs text-muted-foreground">
              <Row label="BP" value={`${systolic}/${diastolic}`} />
              <Row label="HR" value={`${heartRate} bpm`} />
              <Row label="RR" value={`${rr} rpm`} />
              <Row label="Temp" value={`${temp} °C`} />
              <Row label="SpO₂" value={`${spo2} %`} />
              <Row label="AVPU" value={avpu} />
            </div>
            <Button className="w-full" onClick={save}>
              Save triage assessment
            </Button>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Patient</span>
              <span className="font-medium text-foreground">
                {patient.firstName} {patient.lastName}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Current level</span>
              <SatsBadge level={patient.currentSats} size="sm" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function VitalInput({
  icon: Icon,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
}: {
  icon: any
  label: string
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step?: number
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="flex items-center gap-1.5 text-xs">
        <Icon className="h-3.5 w-3.5 text-primary" />
        {label}
      </Label>
      <Input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

function DiscriminatorGroup({
  label,
  color,
  items,
  selected,
  onToggle,
}: {
  label: string
  color: string
  items: string[]
  selected: string[]
  onToggle: (s: string) => void
}) {
  return (
    <div className="rounded-md border border-border p-3">
      <p className="mb-2 flex items-center gap-2 text-xs font-semibold">
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
        {label}
      </p>
      <div className="flex flex-col gap-1.5">
        {items.map((i) => (
          <label key={i} className="flex items-center gap-2 text-xs">
            <Checkbox checked={selected.includes(i)} onCheckedChange={() => onToggle(i)} />
            {i}
          </label>
        ))}
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between">
      <span>{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  )
}
