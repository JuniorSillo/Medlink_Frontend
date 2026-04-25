"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useApp } from "@/lib/store"
import { SatsBadge } from "@/components/sats-badge"
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { HeartPulse, Wind, Thermometer, Droplet, Gauge } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function VitalsPage() {
  const { patients, triage } = useApp()
  const triaged = patients.filter((p) => triage.some((t) => t.patientId === p.id))
  const [selectedId, setSelectedId] = useState(triaged[0]?.id || patients[0]?.id || "")
  const selected = patients.find((p) => p.id === selectedId)
  const latest = triage.find((t) => t.patientId === selectedId)

  // Simulated trend (last 8 readings)
  const trend = useMemo(() => {
    if (!latest) return []
    const v = latest.vitals
    const out: any[] = []
    for (let i = 7; i >= 0; i--) {
      out.push({
        time: `-${i * 2}h`,
        systolic: clamp(v.systolic + rand(-8, 8), 60, 220),
        diastolic: clamp(v.diastolic + rand(-5, 5), 40, 140),
        hr: clamp(v.heartRate + rand(-6, 6), 40, 180),
        rr: clamp(v.respiratoryRate + rand(-2, 2), 8, 40),
        temp: +(v.temperature + rand(-3, 3) * 0.1).toFixed(1),
        spo2: clamp(v.spo2 + rand(-2, 1), 85, 100),
      })
    }
    return out
  }, [latest?.patientId])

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
            {patients.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.firstName} {p.lastName} · {p.fileNumber}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selected && latest ? (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <VitalCard icon={Gauge} label="BP" value={`${latest.vitals.systolic}/${latest.vitals.diastolic}`} unit="mmHg" />
            <VitalCard icon={HeartPulse} label="Heart rate" value={`${latest.vitals.heartRate}`} unit="bpm" />
            <VitalCard icon={Wind} label="Resp rate" value={`${latest.vitals.respiratoryRate}`} unit="rpm" />
            <VitalCard icon={Thermometer} label="Temp" value={`${latest.vitals.temperature}`} unit="°C" />
            <VitalCard icon={Droplet} label="SpO₂" value={`${latest.vitals.spo2}`} unit="%" />
            <Card>
              <CardContent className="flex flex-col gap-1 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">SATS</p>
                <SatsBadge level={latest.level} size="lg" />
                <p className="text-xs text-muted-foreground">TEWS {latest.tews}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Trend — last 16 hours</CardTitle>
              <CardDescription>
                {selected.firstName} {selected.lastName} · Recorded {formatDistanceToNow(new Date(latest.performedAt), { addSuffix: true })}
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

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min
}
function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(n)))
}
