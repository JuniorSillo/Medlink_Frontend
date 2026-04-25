"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PatientRegistrationDialog } from "@/components/patient-registration-dialog"
import { SatsBadge } from "@/components/sats-badge"
import { useApp } from "@/lib/store"
import { Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"

const STATUSES = ["all", "waiting", "in-triage", "in-consultation", "admitted", "discharged", "scheduled"] as const

export default function PatientsPage() {
  const { patients } = useApp()
  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<string>("all")
  const [sats, setSats] = useState<string>("all")

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return patients.filter((p) => {
      const matchesQuery =
        !q ||
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
        p.fileNumber.toLowerCase().includes(q) ||
        p.idNumber.includes(q)
      const matchesStatus = status === "all" || p.status === status
      const matchesSats = sats === "all" || p.currentSats === sats
      return matchesQuery && matchesStatus && matchesSats
    })
  }, [patients, query, status, sats])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Patients</h1>
          <p className="text-sm text-muted-foreground">Register, search & manage patient records.</p>
        </div>
        <PatientRegistrationDialog />
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search by name, file number or ID..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" />
          </div>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s === "all" ? "All statuses" : s.replace("-", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sats} onValueChange={setSats}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="SATS" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All SATS</SelectItem>
              <SelectItem value="red">Red</SelectItem>
              <SelectItem value="orange">Orange</SelectItem>
              <SelectItem value="yellow">Yellow</SelectItem>
              <SelectItem value="green">Green</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>File #</TableHead>
                <TableHead>ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>SATS</TableHead>
                <TableHead>Arrived</TableHead>
                <TableHead>Conditions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id} className="cursor-pointer">
                  <TableCell>
                    <Link href={`/patients/${p.id}`} className="flex flex-col hover:underline">
                      <span className="font-medium">
                        {p.firstName} {p.lastName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {p.gender} · {calcAge(p.dob)} yrs · {p.province}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{p.fileNumber}</TableCell>
                  <TableCell className="font-mono text-xs">{p.idNumber}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {p.status.replace("-", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <SatsBadge level={p.currentSats} size="sm" />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {p.arrivalTime ? formatDistanceToNow(new Date(p.arrivalTime), { addSuffix: true }) : "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {p.chronicConditions.slice(0, 2).map((c) => (
                        <Badge key={c} variant="secondary" className="text-[10px]">
                          {c}
                        </Badge>
                      ))}
                      {p.chronicConditions.length > 2 && (
                        <Badge variant="secondary" className="text-[10px]">
                          +{p.chronicConditions.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-sm text-muted-foreground">
                    No patients match your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function calcAge(dob: string) {
  const d = new Date(dob)
  const diff = Date.now() - d.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
}
