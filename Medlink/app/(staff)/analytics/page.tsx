"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
  Cell,
  Pie,
  PieChart,
} from "recharts"
import { TrendingUp, Users, Clock, Activity } from "lucide-react"
import { apiRequest } from "@/lib/api-client"

export default function AnalyticsPage() {
  const [summary, setSummary] = useState({ totalPatients: 0, totalAppointments: 0, totalPrescriptions: 0 })
  const [dailyVisits, setDailyVisits] = useState<Array<{ date: string; visits: number }>>([])
  const [triageDistribution, setTriageDistribution] = useState<Array<{ level: string; value: number; color: string }>>([])
  const [diseaseBurden, setDiseaseBurden] = useState<Array<{ disease: string; cases: number }>>([])
  const [waitTimes, setWaitTimes] = useState({ averageMinutes: 0 })
  const [treatmentSuccess, setTreatmentSuccess] = useState({ successRate: 0 })

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [s, dv, td, db, wt, ts] = await Promise.all([
          apiRequest<{ totalPatients: number; totalAppointments: number; totalPrescriptions: number }>("/api/analytics/summary"),
          apiRequest<{ data: Array<{ date: string; visits: number }> }>("/api/analytics/daily-visits?days=7"),
          apiRequest<{ distribution: Array<{ priority: string; count: number }> }>("/api/analytics/triage-distribution"),
          apiRequest<{ burden: Array<{ type: string; count: number }> }>("/api/analytics/disease-burden?days=30"),
          apiRequest<{ averageMinutes: number }>("/api/analytics/wait-times"),
          apiRequest<{ successRate: number }>("/api/analytics/treatment-success"),
        ])
        if (cancelled) return
        setSummary(s)
        setDailyVisits((dv.data ?? []).map((x) => ({ date: new Date(x.date).toLocaleDateString("en-ZA", { weekday: "short" }), visits: x.visits })))
        setTriageDistribution(
          (td.distribution ?? []).map((x, idx) => ({
            level: x.priority || "Unknown",
            value: x.count,
            color: ["var(--sats-red)", "var(--sats-orange)", "var(--sats-yellow)", "var(--sats-green)"][idx % 4],
          })),
        )
        setDiseaseBurden((db.burden ?? []).map((x) => ({ disease: x.type, cases: x.count })))
        setWaitTimes({ averageMinutes: wt.averageMinutes ?? 0 })
        setTreatmentSuccess({ successRate: ts.successRate ?? 0 })
      } catch {}
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="flex flex-col gap-6 p-6 md:p-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Public Health Analytics</h1>
        <p className="text-muted-foreground mt-1">
          Operational insights and disease surveillance for the facility
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Visits (7 days)
            </CardDescription>
            <CardTitle className="text-3xl">
              {dailyVisits.reduce((s, d) => s + d.visits, 0)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Avg Wait
            </CardDescription>
            <CardTitle className="text-3xl">{Math.round(waitTimes.averageMinutes)}m</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" /> Active Prescriptions
            </CardDescription>
            <CardTitle className="text-3xl">{summary.totalPrescriptions}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> Treatment Success
            </CardDescription>
            <CardTitle className="text-3xl">{Math.round(treatmentSuccess.successRate)}%</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Daily Patient Visits</CardTitle>
            <CardDescription>Last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ visits: { label: "Visits", color: "var(--chart-1)" } }}
              className="h-[260px] w-full"
            >
              <LineChart data={dailyVisits}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="visits"
                  stroke="var(--color-visits)"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Current Triage Distribution</CardTitle>
            <CardDescription>SATS categories — live</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ value: { label: "Patients" } }}
              className="h-[260px] w-full"
            >
              <PieChart>
                <Pie data={triageDistribution} dataKey="value" nameKey="level" outerRadius={90} label>
                  {triageDistribution.map((entry) => (
                    <Cell key={entry.level} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Disease Burden (30 days)</CardTitle>
            <CardDescription>Conditions diagnosed at this facility</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{ cases: { label: "Cases", color: "var(--chart-1)" } }}
              className="h-[260px] w-full"
            >
              <BarChart data={diseaseBurden}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="disease" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="cases" fill="var(--color-cases)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

