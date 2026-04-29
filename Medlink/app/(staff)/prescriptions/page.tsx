"use client"

import { useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Pill, AlertTriangle, ShieldAlert } from "lucide-react"
import { apiRequest } from "@/lib/api-client"

type PrescriptionItem = {
  id: number
  patientName: string
  doctorName: string
  drugName: string
  dosage: string
  frequency: string
  instructions?: string | null
  status: string
}

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>([])
  const [interactionCount, setInteractionCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await apiRequest<PrescriptionItem[]>("/api/prescriptions")
        if (cancelled) return
        setPrescriptions(data ?? [])
        const withInteractions = await Promise.all(
          (data ?? []).slice(0, 20).map(async (p): Promise<number> => {
            try {
              const res = await apiRequest<{ interactions: unknown[] }>(`/api/prescriptions/${p.id}/interactions`)
              return (res.interactions ?? []).length > 0 ? 1 : 0
            } catch {
              return 0
            }
          }),
        )
        setInteractionCount(withInteractions.reduce<number>((a, b) => a + b, 0))
      } catch {}
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const activeCount = useMemo(
    () => prescriptions.filter((p) => p.status.toLowerCase() === "active").length,
    [prescriptions],
  )

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prescriptions</h1>
          <p className="text-muted-foreground mt-1">
            E-prescribing with real-time drug-interaction checks
          </p>
        </div>
        <Alert className="max-w-xl">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Live mode</AlertTitle>
          <AlertDescription>
            This view is fully backend-driven. Prescription creation stays in the clinical workflow endpoint where
            drug selection is required.
          </AlertDescription>
        </Alert>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Active</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              <Pill className="w-6 h-6 text-primary" />
              {activeCount}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>With Interactions</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-6 h-6" />
              {interactionCount}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Medications</CardDescription>
            <CardTitle className="text-3xl">
              {prescriptions.length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Prescriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Diagnosis</TableHead>
                <TableHead>Medications</TableHead>
                <TableHead>Prescriber</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {prescriptions.map((rx) => {
                return (
                  <TableRow key={rx.id}>
                    <TableCell className="font-medium">
                      {rx.patientName}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-55 truncate">
                      {rx.instructions || "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="secondary" className="text-xs font-normal">
                          {rx.drugName} {rx.dosage}
                        </Badge>
                        <Badge variant="outline" className="text-xs font-normal">
                          {rx.frequency}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {rx.doctorName}
                    </TableCell>
                    <TableCell>
                      <Badge variant={rx.status.toLowerCase() === "active" ? "default" : "secondary"}>
                        {rx.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}