"use client"

import { useMemo } from "react"
import Link from "next/link"
import {
  Activity,
  AlertTriangle,
  BedDouble,
  CalendarCheck2,
  ClipboardList,
  Clock,
  Users,
} from "lucide-react"
import { KpiCard } from "@/components/kpi-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { SatsBadge } from "@/components/sats-badge"
import { useApp } from "@/lib/store"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { formatDistanceToNow } from "date-fns"

export default function DashboardPage() {
  const { patients, triage, appointments, audit, currentUser } = useApp()

  const kpis = useMemo(() => {
    const totalToday = patients.filter((p) => p.arrivalTime && new Date(p.arrivalTime) > new Date(Date.now() - 86400000))
    const critical = patients.filter((p) => p.currentSats === "red" || p.currentSats === "orange").length
    const admitted = patients.filter((p) => p.status === "admitted").length
    const upcoming = appointments.filter((a) => a.status === "scheduled" && new Date(a.date) > new Date()).length
    const waiting = patients.filter((p) => p.status === "waiting" || p.status === "in-triage").length
    return { totalToday: totalToday.length, critical, admitted, upcoming, waiting }
  }, [patients, appointments])

  const chartData = useMemo(() => {
    // last 12 hours of arrivals
    const buckets: { hour: string; patients: number }[] = []
    for (let i = 11; i >= 0; i--) {
      const hourStart = new Date(Date.now() - i * 3600000)
      buckets.push({
        hour: hourStart.getHours().toString().padStart(2, "0") + ":00",
        patients: Math.max(0, Math.round(3 + Math.sin(i / 2) * 3 + Math.random() * 3)),
      })
    }
    return buckets
  }, [])

  const queue = useMemo(() => {
    return patients
      .filter((p) => p.status === "waiting" || p.status === "in-triage")
      .sort((a, b) => {
        const prio = { red: 1, orange: 2, yellow: 3, green: 4, blue: 5 } as const
        const ap = a.currentSats ? prio[a.currentSats] : 6
        const bp = b.currentSats ? prio[b.currentSats] : 6
        if (ap !== bp) return ap - bp
        return (a.arrivalTime || "").localeCompare(b.arrivalTime || "")
      })
      .slice(0, 8)
  }, [patients])

  const recentActivity = audit.slice(0, 6)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-2 md:flex-row md:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Good {greeting()}, {currentUser?.name.split(" ").slice(-1)[0] || "Doctor"}
          </h1>
          <p className="text-sm text-muted-foreground">Here&apos;s what&apos;s happening across your hospital today.</p>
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
        <KpiCard label="Patients today" value={kpis.totalToday} icon={Users} delta={{ value: 12, isGood: true }} />
        <KpiCard label="Critical" value={kpis.critical} icon={AlertTriangle} intent="danger" hint="SATS Red + Orange" />
        <KpiCard label="In queue" value={kpis.waiting} icon={Clock} intent="warning" hint="Awaiting triage/consult" />
        <KpiCard label="Admitted" value={kpis.admitted} icon={BedDouble} intent="success" />
        <KpiCard label="Appointments" value={kpis.upcoming} icon={CalendarCheck2} hint="Upcoming scheduled" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Patient arrivals — last 12 hours</CardTitle>
              <CardDescription>Hourly inflow across all entry points</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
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
            <CardDescription>Prioritised by SATS level & arrival</CardDescription>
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
                  <span className="text-sm font-medium">
                    {p.firstName} {p.lastName}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{p.fileNumber}</span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <SatsBadge level={p.currentSats} size="sm" />
                  {p.arrivalTime && (
                    <span className="text-[10px] text-muted-foreground">
                      {formatDistanceToNow(new Date(p.arrivalTime), { addSuffix: true })}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s appointments</CardTitle>
            <CardDescription>Upcoming & recent</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {appointments.slice(0, 5).map((a) => {
              const patient = patients.find((p) => p.id === a.patientId)
              return (
                <div key={a.id} className="flex items-center justify-between rounded-md border border-border p-2 text-sm">
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {patient?.firstName} {patient?.lastName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {a.department} · {a.reason}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium">{new Date(a.date).toLocaleString()}</p>
                    <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{a.status}</p>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Audit trail</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {recentActivity.map((a) => (
              <div key={a.id} className="flex items-start gap-3 border-b border-border pb-2 last:border-0 last:pb-0">
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                  style={{
                    background:
                      a.severity === "critical" ? "#d64545" : a.severity === "warning" ? "#f08c2e" : "#0F6382",
                  }}
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-sm">
                    <span className="font-medium">{a.action.replace(/_/g, " ").toLowerCase()}</span>
                    {a.target && <span className="text-muted-foreground"> · {a.target}</span>}
                  </p>
                  {a.details && <p className="text-xs text-muted-foreground">{a.details}</p>}
                  <p className="text-[10px] text-muted-foreground">
                    {formatDistanceToNow(new Date(a.timestamp), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return "morning"
  if (h < 18) return "afternoon"
  return "evening"
}
