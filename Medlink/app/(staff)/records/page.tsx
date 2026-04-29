"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, FileText, ShieldCheck } from "lucide-react"
import { apiRequest } from "@/lib/api-client"

type MedicalRecordItem = {
  id: number
  patientId: number
  patientName: string
  recordType: string
  title: string
  description?: string | null
  recordDate: string
  createdByName: string
}

export default function RecordsPage() {
  const [records, setRecords] = useState<MedicalRecordItem[]>([])
  const [query, setQuery] = useState("")

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await apiRequest<MedicalRecordItem[]>("/api/medical-records")
        if (!cancelled) setRecords(data ?? [])
      } catch {}
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = records.filter((r) => {
    const hay = `${r.patientName} ${r.recordType} ${r.title} ${r.description ?? ""}`.toLowerCase()
    return hay.includes(query.toLowerCase())
  })

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Electronic Health Records</h1>
          <p className="text-muted-foreground mt-1">Secure, interoperable clinical records</p>
        </div>
        <Badge variant="outline" className="gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-success" />
          POPIA Compliant
        </Badge>
      </div>

      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search records, patient, diagnosis..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Records ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[620px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Title / Summary</TableHead>
                  <TableHead>Clinician</TableHead>
                  <TableHead>ICD-10</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => {
                  return (
                    <TableRow key={r.id}>
                      <TableCell className="text-sm tabular-nums whitespace-nowrap">
                        {new Date(r.recordDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {r.patientName}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {r.recordType}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <p className="font-medium truncate">{r.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{r.description || "—"}</p>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {r.createdByName}
                      </TableCell>
                      <TableCell>—</TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  )
}

