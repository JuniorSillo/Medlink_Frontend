"use client"

import { useState } from "react"
import { useApp } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Search, FileText, ShieldCheck } from "lucide-react"

export default function RecordsPage() {
  const { records, patients, users } = useApp()
  const [query, setQuery] = useState("")

  const filtered = records.filter((r) => {
    const patient = patients.find((p) => p.id === r.patientId)
    if (!patient) return false
    const hay = `${patient.firstName} ${patient.lastName} ${patient.fileNumber} ${r.type} ${r.title} ${r.summary}`.toLowerCase()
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
                  const patient = patients.find((p) => p.id === r.patientId)
                  const doc = users.find((u) => u.id === r.doctorId)
                  return (
                    <TableRow key={r.id}>
                      <TableCell className="text-sm tabular-nums whitespace-nowrap">
                        {new Date(r.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {patient ? `${patient.firstName} ${patient.lastName}` : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {r.type.replace("-", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <p className="font-medium truncate">{r.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{r.summary}</p>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {doc?.name || r.doctorId}
                      </TableCell>
                      <TableCell>
                        {r.icd10 ? (
                          <Badge variant="outline" className="font-mono text-xs">
                            {r.icd10}
                          </Badge>
                        ) : (
                          "—"
                        )}
                      </TableCell>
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
