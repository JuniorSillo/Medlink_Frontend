"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  Activity,
  CalendarCheck2,
  ClipboardList,
  Users,
} from "lucide-react"
import { KpiCard } from "@/components/kpi-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { apiRequest } from "@/lib/api-client"

type Summary = {
  totalPatients: number
  totalAppointments: number
  totalPrescriptions: number
}

type DailyVisits = {
  data: Array<{ date: string; visits: number }>
}

type WaitingStats = {
  total: number
  waiting: number
  done: number
}

type TriageQueue = {
  queue: Array<{ id: number; patientName: string; priority?: string | null; satsLevel?: string | null }>
}

type AppointmentItem = {
  id: number
  patientName: string
  doctorName: string
  appointmentType: string
  scheduledTime: string
  status: string
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [daily, setDaily] = useState<Array<{ hour: string; patients: number }>>([])
  const [waiting, setWaiting] = useState<WaitingStats | null>(null)
  const [queue, setQueue] = useState<TriageQueue["queue"]>([])
  const [appointments, setAppointments] = useState<AppointmentItem[]>([])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [summaryRes, dailyRes, waitingRes, triageRes, appts] = await Promise.all([
          apiRequest<Summary>("/api/analytics/summary"),
          apiRequest<DailyVisits>("/api/analytics/daily-visits?days=7"),
          apiRequest<WaitingStats>("/api/waiting-room/stats"),
          apiRequest<TriageQueue>("/api/triage/queue"),
          apiRequest<AppointmentItem[]>("/api/appointments"),
        ])
        if (cancelled) return
        setSummary(summaryRes)
        setWaiting(waitingRes)
        setQueue(triageRes.queue ?? [])
        setAppointments(appts ?? [])
        setDaily(
          (dailyRes.data ?? []).map((d) => ({
            hour: new Date(d.date).toLocaleDateString("en-ZA", { day: "2-digit", month: "short" }),
            patients: d.visits,
          })),
        )
      } catch {}
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const kpis = useMemo(() => {
    const upcoming = appointments.filter((a) => new Date(a.scheduledTime) > new Date()).length
    return {
      patients: summary?.totalPatients ?? 0,
      prescriptions: summary?.totalPrescriptions ?? 0,
      appointments: summary?.totalAppointments ?? 0,
      waiting: waiting?.waiting ?? 0,
      upcoming,
    }
  }, [appointments, summary, waiting])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Staff Dashboard</h1>
          <p className="text-sm text-muted-foreground">Live operational view from current backend data.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/patients">
              <ClipboardList className="mr-2 h-4 w-4" /> Patient list
            </Link>
          </Button>
          <Button asChild style={{ background: "#0F6382" }}>
            <Link href="/triage">
              <Activity className="mr-2 h-4 w-4" /> Start triage
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <KpiCard label="Total patients" value={kpis.patients} icon={Users} />
        <KpiCard label="Prescriptions" value={kpis.prescriptions} icon={ClipboardList} />
        <KpiCard label="In waiting room" value={kpis.waiting} icon={Activity} intent="warning" />
        <KpiCard label="Total appointments" value={kpis.appointments} icon={CalendarCheck2} />
        <KpiCard label="Upcoming" value={kpis.upcoming} icon={CalendarCheck2} hint="From appointments feed" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Daily visits</CardTitle>
              <CardDescription>Last 7 days</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={daily} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0F6382" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#0F6382" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="hour" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--popover)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="patients" stroke="#0F6382" fill="url(#g1)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Triage queue</CardTitle>
            <CardDescription>Live queue from triage service</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {queue.length === 0 && <p className="text-sm text-muted-foreground">Queue is empty.</p>}
            {queue.map((p) => (
              <Link
                key={p.id}
                href={`/patients/${p.id}`}
                className="flex items-center justify-between rounded-md border border-border bg-card p-2 transition-colors hover:bg-secondary"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{p.patientName}</span>
                  <span className="text-[11px] text-muted-foreground">Priority: {p.priority || "N/A"}</span>
                </div>
                <span className="text-xs text-muted-foreground">{p.satsLevel || "N/A"}</span>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming appointments</CardTitle>
          <CardDescription>Latest appointment feed</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {appointments.slice(0, 6).map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-md border border-border p-2 text-sm">
              <div className="flex flex-col">
                <span className="font-medium">{a.patientName}</span>
                <span className="text-xs text-muted-foreground">{a.appointmentType} · {a.doctorName}</span>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium">{new Date(a.scheduledTime).toLocaleString()}</p>
                <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{a.status}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}