"use client"

import { useState } from "react"
import { useApp } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Clock, Plus, Video, MapPin } from "lucide-react"
import { toast } from "sonner"
import type { Appointment } from "@/lib/types"

export default function AppointmentsPage() {
  const { appointments, patients, users, addAppointment } = useApp()
  const [open, setOpen] = useState(false)
  const doctors = users.filter((u) => u.role === "doctor")

  const [form, setForm] = useState({
    patientId: "",
    doctorId: doctors[0]?.id || "",
    date: "",
    duration: 30,
    type: "consultation" as Appointment["type"],
    department: "General",
    reason: "",
  })

  const sorted = [...appointments].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  )
  const today = new Date().toDateString()
  const todays = sorted.filter((a) => new Date(a.date).toDateString() === today)
  const future = sorted.filter((a) => new Date(a.date) > new Date())

  const handleBook = () => {
    if (!form.patientId || !form.date || !form.doctorId) {
      toast.error("Patient, doctor and date are required")
      return
    }
    addAppointment({
      id: `ap-${Date.now()}`,
      patientId: form.patientId,
      doctorId: form.doctorId,
      date: new Date(form.date).toISOString(),
      duration: form.duration,
      type: form.type,
      department: form.department,
      reason: form.reason,
      status: "scheduled",
    })
    toast.success("Appointment scheduled", {
      description: "SMS reminder queued 24h before the visit",
    })
    setOpen(false)
    setForm({ ...form, patientId: "", date: "", reason: "" })
  }

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground mt-1">Schedule and manage consultations</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Book Appointment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Book Appointment</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-2">
              <div className="flex flex-col gap-2">
                <Label>Patient</Label>
                <Select
                  value={form.patientId}
                  onValueChange={(v) => setForm({ ...form, patientId: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select patient" />
                  </SelectTrigger>
                  <SelectContent>
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.firstName} {p.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Doctor</Label>
                  <Select
                    value={form.doctorId}
                    onValueChange={(v) => setForm({ ...form, doctorId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Date & Time</Label>
                  <Input
                    type="datetime-local"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Type</Label>
                  <Select
                    value={form.type}
                    onValueChange={(v) => setForm({ ...form, type: v as Appointment["type"] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="consultation">Consultation</SelectItem>
                      <SelectItem value="follow-up">Follow-up</SelectItem>
                      <SelectItem value="telemedicine">Telemedicine</SelectItem>
                      <SelectItem value="lab">Lab</SelectItem>
                      <SelectItem value="imaging">Imaging</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Duration (min)</Label>
                  <Input
                    type="number"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Reason</Label>
                <Input
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="Follow-up for diabetes review"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleBook}>Book</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Today</CardDescription>
            <CardTitle className="text-3xl">{todays.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Upcoming</CardDescription>
            <CardTitle className="text-3xl">{future.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Telemedicine</CardDescription>
            <CardTitle className="text-3xl">
              {future.filter((a) => a.type === "telemedicine").length}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            {sorted.map((apt) => {
              const patient = patients.find((p) => p.id === apt.patientId)
              const doc = users.find((u) => u.id === apt.doctorId)
              const date = new Date(apt.date)
              return (
                <div
                  key={apt.id}
                  className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 rounded-lg border border-border bg-card p-4"
                >
                  <div className="flex h-12 w-12 flex-col items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                    <span className="text-[10px] font-medium uppercase">
                      {date.toLocaleDateString("en-US", { month: "short" })}
                    </span>
                    <span className="text-lg font-bold leading-none">{date.getDate()}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {patient ? `${patient.firstName} ${patient.lastName}` : "Unknown"}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {apt.reason} • {doc?.name} • {apt.department}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    {date.toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <Badge
                    variant={apt.type === "telemedicine" ? "default" : "secondary"}
                    className="gap-1 capitalize"
                  >
                    {apt.type === "telemedicine" ? (
                      <Video className="w-3 h-3" />
                    ) : (
                      <MapPin className="w-3 h-3" />
                    )}
                    {apt.type}
                  </Badge>
                  <Badge variant="outline" className="capitalize">
                    {apt.status}
                  </Badge>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
