"use client"

import { useEffect, useMemo, useState } from "react"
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
import { apiRequest } from "@/lib/api-client"

type AppointmentItem = {
  id: number
  patientId: number
  patientName: string
  doctorId: number
  doctorName: string
  appointmentType: string
  scheduledTime: string
  duration: number
  status: string
  notes?: string | null
}

type PatientListItem = {
  id: number
  firstName: string
  lastName: string
}

export default function AppointmentsPage() {
  const [loading, setLoading] = useState(true)
  const [appointments, setAppointments] = useState<AppointmentItem[]>([])
  const [patients, setPatients] = useState<PatientListItem[]>([])
  const [open, setOpen] = useState(false)
  const doctors = useMemo(() => {
    const map = new Map<number, string>()
    for (const a of appointments) map.set(a.doctorId, a.doctorName)
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [appointments])

  const [form, setForm] = useState({
    patientId: "",
    doctorId: "",
    date: "",
    duration: 30,
    type: "Consultation",
    reason: "",
  })

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const [appts, patientPage] = await Promise.all([
          apiRequest<AppointmentItem[]>("/api/appointments"),
          apiRequest<{ data: PatientListItem[] }>("/api/patients?page=1&limit=200"),
        ])
        if (cancelled) return
        setAppointments(appts ?? [])
        setPatients(patientPage.data ?? [])
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load appointments"
        toast.error("Failed to load appointments", { description: msg })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (form.doctorId || doctors.length === 0) return
    setForm((prev) => ({ ...prev, doctorId: String(doctors[0].id) }))
  }, [doctors, form.doctorId])

  const sorted = [...appointments].sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())
  const today = new Date().toDateString()
  const todays = sorted.filter((a) => new Date(a.scheduledTime).toDateString() === today)
  const future = sorted.filter((a) => new Date(a.scheduledTime) > new Date())

  const handleBook = async () => {
    if (!form.patientId || !form.date || !form.doctorId) {
      toast.error("Patient, doctor and date are required")
      return
    }
    try {
      await apiRequest("/api/appointments", {
        method: "POST",
        body: {
          patientId: Number(form.patientId),
          doctorId: Number(form.doctorId),
          appointmentType: form.type,
          scheduledTime: new Date(form.date).toISOString(),
          duration: form.duration,
          notes: form.reason || null,
        },
      })
      const refreshed = await apiRequest<AppointmentItem[]>("/api/appointments")
      setAppointments(refreshed ?? [])
      toast.success("Appointment scheduled")
      setOpen(false)
      setForm((prev) => ({ ...prev, patientId: "", date: "", reason: "" }))
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to schedule appointment"
      toast.error("Failed to schedule appointment", { description: msg })
    }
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
                      <SelectItem key={p.id} value={String(p.id)}>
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
                        <SelectItem key={d.id} value={String(d.id)}>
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
                    onValueChange={(v) => setForm({ ...form, type: v })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Consultation">Consultation</SelectItem>
                      <SelectItem value="FollowUp">Follow-up</SelectItem>
                      <SelectItem value="Telemedicine">Telemedicine</SelectItem>
                      <SelectItem value="Procedure">Procedure</SelectItem>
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
              {future.filter((a) => a.appointmentType.toLowerCase() === "telemedicine").length}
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
            {loading && <p className="text-sm text-muted-foreground">Loading appointments...</p>}
            {sorted.map((apt) => {
              const date = new Date(apt.scheduledTime)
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
                      {apt.patientName}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {apt.notes || "General consultation"} • {apt.doctorName}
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
                    variant={apt.appointmentType.toLowerCase() === "telemedicine" ? "default" : "secondary"}
                    className="gap-1 capitalize"
                  >
                    {apt.appointmentType.toLowerCase() === "telemedicine" ? (
                      <Video className="w-3 h-3" />
                    ) : (
                      <MapPin className="w-3 h-3" />
                    )}
                    {apt.appointmentType}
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


