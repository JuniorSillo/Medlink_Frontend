"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PatientRegistrationDialog } from "@/components/patient-registration-dialog"
import { Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { apiRequest } from "@/lib/api-client"

type PatientRow = {
  id: number
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: string
  city?: string | null
  state?: string | null
  allergies?: string | null
  medicalHistory?: string | null
}

export default function PatientsPage() {
  const [loading, setLoading] = useState(true)
  const [patients, setPatients] = useState<PatientRow[]>([])
  const [query, setQuery] = useState("")
  const [gender, setGender] = useState<string>("all")

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const page = await apiRequest<{ data: PatientRow[] }>("/api/patients?page=1&limit=500")
        if (!cancelled) setPatients(page.data ?? [])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    return patients.filter((p) => {
      const matchesQuery = !q || `${p.firstName} ${p.lastName}`.toLowerCase().includes(q)
      const matchesGender = gender === "all" || p.gender.toLowerCase() === gender
      return matchesQuery && matchesGender
    })
  }, [patients, query, gender])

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
          <Select value={gender} onValueChange={setGender}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All genders</SelectItem>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="other">Other</SelectItem>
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
                <TableHead>Gender</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Allergies</TableHead>
                <TableHead>Conditions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-sm text-muted-foreground">
                    Loading patients...
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((p) => (
                <TableRow key={p.id} className="cursor-pointer">
                  <TableCell>
                    <Link href={`/patients/${p.id}`} className="flex flex-col hover:underline">
                      <span className="font-medium">
                        {p.firstName} {p.lastName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {calcAge(p.dateOfBirth)} yrs
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {p.gender}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{p.city || p.state || "—"}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{p.allergies || "None reported"}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(p.medicalHistory || "")
                        .split(",")
                        .map((x) => x.trim())
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((c) => (
                        <Badge key={c} variant="secondary" className="text-[10px]">
                          {c}
                        </Badge>
                      ))}
                      {(p.medicalHistory || "")
                        .split(",")
                        .map((x) => x.trim())
                        .filter(Boolean).length > 2 && (
                        <Badge variant="secondary" className="text-[10px]">
                          +
                          {(p.medicalHistory || "")
                            .split(",")
                            .map((x) => x.trim())
                            .filter(Boolean).length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {!loading && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-sm text-muted-foreground">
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

