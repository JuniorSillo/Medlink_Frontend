"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SatsBadge } from "@/components/sats-badge"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"
import { Clock } from "lucide-react"
import { apiRequest } from "@/lib/api-client"

type QueueItem = {
  id: number
  patientId: number
  patientName: string
  priority?: string | null
  satsLevel?: string | null
  tewsScore?: number | null
  createdAt: string
}

type TriageQueueResponse = {
  count: number
  queue: QueueItem[]
}

export default function TriagePage() {
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const data = await apiRequest<TriageQueueResponse>("/api/triage/queue")
        if (cancelled) return
        setQueue(data.queue ?? [])
        setSelectedId((prev) => prev ?? data.queue?.[0]?.id ?? null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const selected = queue.find((p) => p.id === selectedId)

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">SATS Triage</h1>
        <p className="text-sm text-muted-foreground">
          Assign each patient a priority using the South African Triage Scale (SATS). TEWS score is calculated
          automatically from vitals with discriminator overrides.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Queue ({queue.length})</CardTitle>
            <CardDescription>Select a patient to triage</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 p-2">
            {loading && <p className="p-4 text-sm text-muted-foreground">Loading triage queue...</p>}
            {queue.map((p) => {
              const isActive = p.id === selectedId
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className={`flex flex-col gap-1 rounded-md border p-3 text-left transition-colors ${
                    isActive ? "border-primary bg-secondary" : "border-border hover:bg-secondary/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">
                      {p.patientName}
                    </span>
                    <SatsBadge level={(p.satsLevel?.toLowerCase() as "red" | "orange" | "yellow" | "green" | "blue") || "blue"} size="sm" />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Patient #{p.patientId}</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDistanceToNow(new Date(p.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  {p.tewsScore != null && <span className="text-[11px] text-muted-foreground">TEWS {p.tewsScore}</span>}
                </button>
              )
            })}
            {queue.length === 0 && <p className="p-4 text-sm text-muted-foreground">No patients awaiting triage.</p>}
          </CardContent>
        </Card>

        {selected ? (
          <Card>
            <CardHeader>
              <CardTitle>{selected.patientName}</CardTitle>
              <CardDescription>Live triage data from backend</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">Priority:</span> {selected.priority || "Unassigned"}
              </p>
              <p>
                <span className="text-muted-foreground">SATS:</span> {selected.satsLevel || "N/A"}
              </p>
              <p>
                <span className="text-muted-foreground">TEWS:</span> {selected.tewsScore ?? "N/A"}
              </p>
              <p className="text-muted-foreground">
                Use your clinical workstation flow/API tools for full assessment updates.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="flex h-64 flex-col items-center justify-center text-center text-sm text-muted-foreground">
              <p>Select a patient from the queue to begin triage.</p>
              <Button variant="outline" className="mt-3" onClick={() => setSelectedId(queue[0]?.id ?? null)}>
                Pick next in queue
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

