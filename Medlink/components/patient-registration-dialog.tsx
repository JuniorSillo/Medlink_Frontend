"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useApp } from "@/lib/store"
import type { Patient } from "@/lib/types"
import { Textarea } from "@/components/ui/textarea"
import { UserPlus } from "lucide-react"

const PROVINCES = [
  "Gauteng",
  "Western Cape",
  "KwaZulu-Natal",
  "Eastern Cape",
  "Limpopo",
  "Mpumalanga",
  "North West",
  "Free State",
  "Northern Cape",
]

export function PatientRegistrationDialog({ trigger }: { trigger?: React.ReactNode }) {
  const { addPatient, patients } = useApp()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    idNumber: "",
    dob: "",
    gender: "male" as "male" | "female" | "other",
    phone: "",
    province: "Gauteng",
    address: "",
    medicalAidNumber: "",
    chronicConditions: "",
    allergies: "",
    kinName: "",
    kinPhone: "",
    kinRelation: "",
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.firstName || !form.lastName || !form.idNumber) {
      toast.error("Please fill required fields")
      return
    }
    const p: Patient = {
      id: `p-${Date.now()}`,
      fileNumber: `MED-2026-${String(patients.length + 1).padStart(4, "0")}`,
      firstName: form.firstName,
      lastName: form.lastName,
      idNumber: form.idNumber,
      dob: form.dob || "1990-01-01",
      gender: form.gender,
      phone: form.phone,
      province: form.province,
      address: form.address,
      medicalAidNumber: form.medicalAidNumber || undefined,
      chronicConditions: form.chronicConditions ? form.chronicConditions.split(",").map((s) => s.trim()) : [],
      allergies: form.allergies ? form.allergies.split(",").map((s) => s.trim()) : [],
      nextOfKin: { name: form.kinName, phone: form.kinPhone, relation: form.kinRelation },
      registeredAt: new Date().toISOString(),
      status: "waiting",
      arrivalTime: new Date().toISOString(),
    }
    addPatient(p)
    toast.success(`${p.firstName} ${p.lastName} registered`, { description: `File ${p.fileNumber}` })
    setOpen(false)
    setForm({ ...form, firstName: "", lastName: "", idNumber: "", dob: "", phone: "", address: "" })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger ? (
        <span onClick={() => setOpen(true)}>{trigger}</span>
      ) : (
        <Button onClick={() => setOpen(true)} style={{ background: "#0F6382" }}>
          <UserPlus className="mr-2 h-4 w-4" /> Register patient
        </Button>
      )}
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Register new patient</DialogTitle>
          <DialogDescription>Capture the patient&apos;s demographic & emergency contact details.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="fn">First name *</Label>
            <Input id="fn" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ln">Last name *</Label>
            <Input id="ln" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="id">SA ID number *</Label>
            <Input id="id" value={form.idNumber} onChange={(e) => setForm({ ...form, idNumber: e.target.value })} required maxLength={13} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="dob">Date of birth</Label>
            <Input id="dob" type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Gender</Label>
            <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v as any })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ph">Phone</Label>
            <Input id="ph" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+27..." />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Province</Label>
            <Select value={form.province} onValueChange={(v) => setForm({ ...form, province: v })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROVINCES.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ma">Medical aid #</Label>
            <Input id="ma" value={form.medicalAidNumber} onChange={(e) => setForm({ ...form, medicalAidNumber: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <Label htmlFor="addr">Address</Label>
            <Textarea id="addr" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cc">Chronic conditions (comma-separated)</Label>
            <Input id="cc" value={form.chronicConditions} onChange={(e) => setForm({ ...form, chronicConditions: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="al">Allergies (comma-separated)</Label>
            <Input id="al" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="kn">Next of kin name</Label>
            <Input id="kn" value={form.kinName} onChange={(e) => setForm({ ...form, kinName: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="kp">Next of kin phone</Label>
            <Input id="kp" value={form.kinPhone} onChange={(e) => setForm({ ...form, kinPhone: e.target.value })} />
          </div>
          <DialogFooter className="md:col-span-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" style={{ background: "#0F6382" }}>
              Register patient
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
