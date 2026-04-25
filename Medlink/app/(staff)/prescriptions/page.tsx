"use client"

import { useState, useMemo } from "react"
import { useApp } from "@/lib/store"
import { DRUG_INTERACTIONS } from "@/lib/mock-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Plus, Pill, AlertTriangle, Trash2, ShieldAlert } from "lucide-react"
import { toast } from "sonner"
import type { Prescription } from "@/lib/types"

type Med = Prescription["medications"][number]

function checkInteractions(meds: string[]): string[] {
  const lower = meds.map((m) => m.toLowerCase())
  const warnings: string[] = []
  for (let i = 0; i < lower.length; i++) {
    const partners = DRUG_INTERACTIONS[lower[i]] || []
    for (let j = i + 1; j < lower.length; j++) {
      if (partners.includes(lower[j])) {
        warnings.push(`${meds[i]} + ${meds[j]}`)
      }
    }
  }
  return warnings
}

export default function PrescriptionsPage() {
  const { prescriptions, patients, users, currentUser, addPrescription } = useApp()
  const [open, setOpen] = useState(false)
  const [patientId, setPatientId] = useState("")
  const [diagnosis, setDiagnosis] = useState("")
  const [meds, setMeds] = useState<Med[]>([
    { name: "", dose: "", frequency: "OD", duration: "7 days", instructions: "" },
  ])

  const activeCount = prescriptions.filter((p) => p.status === "active").length
  const interactions = useMemo(
    () => checkInteractions(meds.map((m) => m.name).filter(Boolean)),
    [meds],
  )

  const updateMed = (i: number, patch: Partial<Med>) =>
    setMeds((prev) => prev.map((m, idx) => (idx === i ? { ...m, ...patch } : m)))
  const removeMed = (i: number) =>
    setMeds((prev) => prev.filter((_, idx) => idx !== i))

  const resetForm = () => {
    setPatientId("")
    setDiagnosis("")
    setMeds([{ name: "", dose: "", frequency: "OD", duration: "7 days", instructions: "" }])
  }

  const submit = () => {
    if (!patientId || meds.every((m) => !m.name)) {
      toast.error("Please select a patient and add at least one medication")
      return
    }
    addPrescription({
      id: `rx-${Date.now()}`,
      patientId,
      prescribedBy: currentUser?.id || "u-d1",
      prescribedAt: new Date().toISOString(),
      medications: meds.filter((m) => m.name && m.dose),
      status: "active",
      diagnosis,
      interactions,
    })
    const p = patients.find((x) => x.id === patientId)
    toast.success(`Prescription created for ${p?.firstName} ${p?.lastName}`, {
      description: interactions.length
        ? `Flagged ${interactions.length} interaction(s) for review`
        : "No interactions detected",
    })
    setOpen(false)
    resetForm()
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prescriptions</h1>
          <p className="text-muted-foreground mt-1">
            E-prescribing with real-time drug-interaction checks
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (!o) resetForm()
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Prescription
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Prescription</DialogTitle>
              <DialogDescription>
                Add medications — interactions are checked as you type.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-2">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Patient *</Label>
                  <Select value={patientId} onValueChange={setPatientId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.firstName} {p.lastName} • {p.fileNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Diagnosis</Label>
                  <Input
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="e.g. Essential Hypertension"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <Label>Medications *</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setMeds((prev) => [
                        ...prev,
                        { name: "", dose: "", frequency: "OD", duration: "7 days", instructions: "" },
                      ])
                    }
                  >
                    <Plus className="w-3.5 h-3.5 mr-1.5" /> Add
                  </Button>
                </div>
                <div className="flex flex-col gap-3">
                  {meds.map((m, i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-2 rounded-lg border border-border bg-muted/30 p-3"
                    >
                      <div className="grid gap-2 md:grid-cols-[1fr_120px_140px_140px_auto]">
                        <Input
                          placeholder="Drug name"
                          value={m.name}
                          onChange={(e) => updateMed(i, { name: e.target.value })}
                        />
                        <Input
                          placeholder="Dose"
                          value={m.dose}
                          onChange={(e) => updateMed(i, { dose: e.target.value })}
                        />
                        <Select
                          value={m.frequency}
                          onValueChange={(v) => updateMed(i, { frequency: v })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="OD">OD (Once daily)</SelectItem>
                            <SelectItem value="BD">BD (Twice daily)</SelectItem>
                            <SelectItem value="TDS">TDS (Three times)</SelectItem>
                            <SelectItem value="QDS">QDS (Four times)</SelectItem>
                            <SelectItem value="Nocte">Nocte</SelectItem>
                            <SelectItem value="PRN">PRN</SelectItem>
                          </SelectContent>
                        </Select>
                        <Input
                          placeholder="Duration"
                          value={m.duration}
                          onChange={(e) => updateMed(i, { duration: e.target.value })}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={meds.length === 1}
                          onClick={() => removeMed(i)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <Textarea
                        placeholder="Instructions (optional)"
                        value={m.instructions || ""}
                        onChange={(e) => updateMed(i, { instructions: e.target.value })}
                        rows={1}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {interactions.length > 0 && (
                <Alert variant="destructive">
                  <ShieldAlert className="h-4 w-4" />
                  <AlertTitle>Potential drug interactions detected</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc pl-4 mt-1">
                      {interactions.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submit}>Prescribe</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
              {prescriptions.filter((p) => (p.interactions?.length || 0) > 0).length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Medications</CardDescription>
            <CardTitle className="text-3xl">
              {prescriptions.reduce((s, p) => s + p.medications.length, 0)}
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
                const p = patients.find((x) => x.id === rx.patientId)
                const doc = users.find((u) => u.id === rx.prescribedBy)
                return (
                  <TableRow key={rx.id}>
                    <TableCell className="font-medium">
                      {p ? `${p.firstName} ${p.lastName}` : "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[220px] truncate">
                      {rx.diagnosis || "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {rx.medications.map((m, i) => (
                          <Badge key={i} variant="secondary" className="text-xs font-normal">
                            {m.name} {m.dose}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {doc?.name || rx.prescribedBy}
                    </TableCell>
                    <TableCell>
                      <Badge variant={rx.status === "active" ? "default" : "secondary"}>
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
