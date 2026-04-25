"use client"

import { useApp } from "@/lib/store"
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

// Synthesized analytics derived from mock store data
function useAnalytics() {
  const { patients, appointments, prescriptions, records } = useApp()
  const dailyVisits = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return {
      date: d.toLocaleDateString("en-ZA", { weekday: "short" }),
      visits: 30 + Math.floor(Math.sin(i * 0.9) * 8) + Math.floor(Math.random() * 6) + i,
    }
  })

  const diseaseBurden = [
    { disease: "TB", cases: 42 },
    { disease: "HIV", cases: 78 },
    { disease: "Diabetes", cases: 95 },
    { disease: "Hypertension", cases: 134 },
    { disease: "Asthma", cases: 56 },
    { disease: "Malaria", cases: 12 },
    { disease: "Trauma", cases: 38 },
  ]

  return { dailyVisits, diseaseBurden, patients, appointments, prescriptions, records }
}

export default function AnalyticsPage() {
  const { dailyVisits, diseaseBurden, patients, prescriptions } = useAnalytics()

  const satsDistribution = [
    { level: "Red", value: patients.filter((p) => p.currentSats === "red").length, color: "var(--sats-red)" },
    { level: "Orange", value: patients.filter((p) => p.currentSats === "orange").length, color: "var(--sats-orange)" },
    { level: "Yellow", value: patients.filter((p) => p.currentSats === "yellow").length, color: "var(--sats-yellow)" },
    { level: "Green", value: patients.filter((p) => p.currentSats === "green").length, color: "var(--sats-green)" },
  ]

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
            <CardTitle className="text-3xl">42m</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" /> Active Prescriptions
            </CardDescription>
            <CardTitle className="text-3xl">
              {prescriptions.filter((p) => p.status === "active").length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5" /> Treatment Success
            </CardDescription>
            <CardTitle className="text-3xl">87%</CardTitle>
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
                <Pie data={satsDistribution} dataKey="value" nameKey="level" outerRadius={90} label>
                  {satsDistribution.map((entry) => (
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
