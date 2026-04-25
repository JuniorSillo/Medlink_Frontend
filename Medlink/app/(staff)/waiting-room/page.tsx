"use client"

import { useMemo, useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { useApp } from "@/lib/store"
import { SatsBadge } from "@/components/sats-badge"
import { MedLinkLogo } from "@/components/medlink-logo"
import { formatDistanceToNow } from "date-fns"
import { Clock, Users } from "lucide-react"

export default function WaitingRoomPage() {
  const { patients } = useApp()
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(t)
  }, [])

  const queue = useMemo(() => {
    const prio = { red: 1, orange: 2, yellow: 3, green: 4, blue: 5 } as const
    return patients
      .filter((p) => ["waiting", "in-triage"].includes(p.status))
      .sort((a, b) => {
        const ap = a.currentSats ? prio[a.currentSats] : 6
        const bp = b.currentSats ? prio[b.currentSats] : 6
        if (ap !== bp) return ap - bp
        return (a.arrivalTime || "").localeCompare(b.arrivalTime || "")
      })
  }, [patients])

  const stats = useMemo(() => {
    const counts: Record<string, number> = { red: 0, orange: 0, yellow: 0, green: 0 }
    queue.forEach((p) => {
      if (p.currentSats) counts[p.currentSats] = (counts[p.currentSats] || 0) + 1
    })
    return counts
  }, [queue])

  return (
    <div className="-m-4 md:-m-6 min-h-[calc(100vh-4rem)] bg-gradient-to-br from-[#0a1b22] via-[#133c4a] to-[#0a1b22] p-6 text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <MedLinkLogo showWord={false} />
            <div>
              <p className="text-xs uppercase tracking-widest text-white/60">Emergency Department</p>
              <h1 className="text-2xl font-semibold">Waiting Room Display</h1>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold">{now.toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" })}</p>
            <p className="text-xs text-white/60">{now.toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" })}</p>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatTile label="Total waiting" value={queue.length} icon={Users} color="#0F6382" />
          <StatTile label="Red (emergency)" value={stats.red} color="#d64545" />
          <StatTile label="Orange (very urgent)" value={stats.orange} color="#f08c2e" />
          <StatTile label="Yellow (urgent)" value={stats.yellow} color="#e4b400" />
        </div>

        <Card className="bg-white/5 border-white/10 backdrop-blur">
          <CardContent className="p-0">
            <div className="border-b border-white/10 px-6 py-3 text-sm font-medium uppercase tracking-widest text-white/60">
              Now being served — arrange by SATS priority
            </div>
            <div className="divide-y divide-white/10">
              {queue.slice(0, 12).map((p, idx) => (
                <div key={p.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 font-bold">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-lg font-medium">
                      {p.firstName} {p.lastName[0]}.
                    </p>
                    <p className="text-xs text-white/60">File {p.fileNumber.slice(-4)}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-white/70">
                    <Clock className="h-4 w-4" />
                    {p.arrivalTime ? formatDistanceToNow(new Date(p.arrivalTime)) : "-"}
                  </div>
                  <SatsBadge level={p.currentSats} size="lg" />
                </div>
              ))}
              {queue.length === 0 && (
                <div className="py-10 text-center text-white/60">No patients currently waiting.</div>
              )}
            </div>
          </CardContent>
        </Card>

        <footer className="text-center text-xs text-white/40">
          Patients are seen in order of clinical priority, not arrival. Please report any deterioration to triage
          immediately.
        </footer>
      </div>
    </div>
  )
}

function StatTile({ label, value, icon: Icon, color }: { label: string; value: number; icon?: any; color: string }) {
  return (
    <div
      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur"
      style={{ borderLeft: `4px solid ${color}` }}
    >
      <div>
        <p className="text-xs uppercase tracking-wide text-white/60">{label}</p>
        <p className="text-3xl font-bold">{value}</p>
      </div>
      {Icon && <Icon className="h-6 w-6 text-white/40" />}
    </div>
  )
}
