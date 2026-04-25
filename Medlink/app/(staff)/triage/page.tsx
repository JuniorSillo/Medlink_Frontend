"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SatsBadge } from "@/components/sats-badge"
import { useApp } from "@/lib/store"
import { TriageAssessmentForm } from "@/components/triage-assessment"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"
import { Clock } from "lucide-react"

export default function TriagePage() {
  const { patients, triage } = useApp()
  const queue = useMemo(() => patients.filter((p) => ["waiting", "in-triage"].includes(p.status)), [patients])
  const [selectedId, setSelectedId] = useState<string | null>(queue[0]?.id || null)
  const selected = patients.find((p) => p.id === selectedId)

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
            {queue.map((p) => {
              const isActive = p.id === selectedId
              const t = triage.find((x) => x.patientId === p.id)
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
                      {p.firstName} {p.lastName}
                    </span>
                    <SatsBadge level={p.currentSats} size="sm" />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{p.fileNumber}</span>
                    {p.arrivalTime && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDistanceToNow(new Date(p.arrivalTime), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                  {t && <span className="text-[11px] text-muted-foreground">TEWS {t.tews}</span>}
                </button>
              )
            })}
            {queue.length === 0 && <p className="p-4 text-sm text-muted-foreground">No patients awaiting triage.</p>}
          </CardContent>
        </Card>

        {selected ? (
          <TriageAssessmentForm patient={selected} onDone={() => {}} />
        ) : (
          <Card>
            <CardContent className="flex h-64 flex-col items-center justify-center text-center text-sm text-muted-foreground">
              <p>Select a patient from the queue to begin triage.</p>
              <Button variant="outline" className="mt-3" onClick={() => setSelectedId(queue[0]?.id || null)}>
                Pick next in queue
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
