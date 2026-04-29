"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SatsBadge } from "@/components/sats-badge"
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { HeartPulse, Wind, Thermometer, Droplet, Gauge } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { apiRequest } from "@/lib/api-client"

type VitalSignItem = {
  id: number
  patientId: number
  patientName: string
  heartRate?: number | null
  bloodPressureSystolic?: number | null
  bloodPressureDiastolic?: number | null
  oxygenSaturation?: number | null
  temperature?: number | null
  respiratoryRate?: number | null
  recordedAt: string
}

type TrendResponse = {
  readings: Array<{
    time: string
    systolicBp?: number | null
    diastolicBp?: number | null
    heartRate?: number | null
    respiratoryRate?: number | null
    temperature?: number | null
    spo2?: number | null
  }>
}

export default function VitalsPage() {
  const [vitals, setVitals] = useState<VitalSignItem[]>([])
  const [selectedId, setSelectedId] = useState("")
  const [trend, setTrend] = useState<Array<Record<string, string | number>>>([])

  const latestByPatient = useMemo(() => {
    const map = new Map<number, VitalSignItem>()
    for (const v of vitals) {
      if (!map.has(v.patientId)) map.set(v.patientId, v)
    }
    return Array.from(map.values())
  }, [vitals])

  const latest = latestByPatient.find((p) => String(p.patientId) === selectedId)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const data = await apiRequest<VitalSignItem[]>("/api/vital-signs")
      if (cancelled) return
      setVitals(data ?? [])
      if (!selectedId && data?.length) setSelectedId(String(data[0].patientId))
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [selectedId])

  useEffect(() => {
    if (!selectedId) return
    let cancelled = false
    async function loadTrend() {
      try {
        const data = await apiRequest<TrendResponse>(`/api/vital-signs/${selectedId}/trends?hours=16`)
        if (cancelled) return
        setTrend(
          (data.readings ?? []).map((r) => ({
            time: new Date(r.time).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" }),
            systolic: Number(r.systolicBp ?? 0),
            diastolic: Number(r.diastolicBp ?? 0),
            hr: Number(r.heartRate ?? 0),
            rr: Number(r.respiratoryRate ?? 0),
            spo2: Number(r.spo2 ?? 0),
          })),
        )
      } catch {
        setTrend([])
      }
    }
    void loadTrend()
    return () => {
      cancelled = true
    }
  }, [selectedId])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Vital signs monitoring</h1>
          <p className="text-sm text-muted-foreground">View and trend vitals across the triage & ward population.</p>
        </div>
        <Select value={selectedId} onValueChange={setSelectedId}>
          <SelectTrigger className="w-full md:w-[280px]">
            <SelectValue placeholder="Pick patient" />
          </SelectTrigger>
          <SelectContent>
            {latestByPatient.map((p) => (
              <SelectItem key={p.patientId} value={String(p.patientId)}>
                {p.patientName} · #{p.patientId}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {latest ? (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <VitalCard icon={Gauge} label="BP" value={`${latest.bloodPressureSystolic ?? "-"}/${latest.bloodPressureDiastolic ?? "-"}`} unit="mmHg" />
            <VitalCard icon={HeartPulse} label="Heart rate" value={`${latest.heartRate ?? "-"}`} unit="bpm" />
            <VitalCard icon={Wind} label="Resp rate" value={`${latest.respiratoryRate ?? "-"}`} unit="rpm" />
            <VitalCard icon={Thermometer} label="Temp" value={`${latest.temperature ?? "-"}`} unit="°C" />
            <VitalCard icon={Droplet} label="SpO₂" value={`${latest.oxygenSaturation ?? "-"}`} unit="%" />
            <Card>
              <CardContent className="flex flex-col gap-1 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">SATS</p>
                <SatsBadge level="yellow" size="lg" />
                <p className="text-xs text-muted-foreground">Live vitals snapshot</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Trend — last 16 hours</CardTitle>
              <CardDescription>
                {latest.patientName} · Recorded {formatDistanceToNow(new Date(latest.recordedAt), { addSuffix: true })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <TrendChart data={trend} keys={[{ k: "systolic", color: "#0F6382" }, { k: "diastolic", color: "#63B7D5" }]} title="Blood pressure" />
                <TrendChart data={trend} keys={[{ k: "hr", color: "#d64545" }]} title="Heart rate" />
                <TrendChart data={trend} keys={[{ k: "rr", color: "#266F89" }]} title="Respiratory rate" />
                <TrendChart data={trend} keys={[{ k: "spo2", color: "#2e9e5a" }]} title="SpO₂" yDomain={[85, 100]} />
              </div>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">No vitals recorded yet for this patient.</CardContent>
        </Card>
      )}
    </div>
  )
}

function VitalCard({ icon: Icon, label, value, unit }: any) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="text-xl font-semibold">
            {value} <span className="text-xs font-normal text-muted-foreground">{unit}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

function TrendChart({ data, keys, title, yDomain }: { data: any[]; keys: { k: string; color: string }[]; title: string; yDomain?: [number, number] }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{title}</p>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="time" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <YAxis domain={yDomain as any} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
            {keys.map((k) => (
              <Line key={k.k} type="monotone" dataKey={k.k} stroke={k.color} strokeWidth={2} dot={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}


