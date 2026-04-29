"use client"

import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { toast } from "sonner"
import { useAuth } from "@/lib/store"
import { apiRequest } from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Calendar, Clock, Plus, Video, MapPin } from "lucide-react"

type AppointmentItem = {
  id: number
  patientId: number
  doctorId: number
  doctorName: string
  appointmentType: string
  scheduledTime: string
  duration: number
  status: string
  notes?: string | null
}

type PrescriptionDoctorSource = {
  doctorId: number
  doctorName: string
}

export default function PatientAppointments() {
  const searchParams = useSearchParams()
  const { user } = useAuth()
  const patientId = user?.patientId ? Number(user.patientId) : null

  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [appointments, setAppointments] = useState<AppointmentItem[]>([])
  const [prescriptionDoctors, setPrescriptionDoctors] = useState<PrescriptionDoctorSource[]>([])

  const [doctorId, setDoctorId] = useState("")
  const [type, setType] = useState("Consultation")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("10:00")
  const [reason, setReason] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const shouldOpen = searchParams.get("open")
    if (shouldOpen !== "1") return

    const reasonParam = searchParams.get("reason")
    const typeParam = searchParams.get("type")
    const doctorParam = searchParams.get("doctorId")

    if (reasonParam) setReason(reasonParam)
    if (typeParam) setType(typeParam)
    if (doctorParam) setDoctorId(doctorParam)
    setOpen(true)
  }, [searchParams])

  useEffect(() => {
    if (!patientId) return
    let cancelled = false

    async function load() {
      setLoading(true)
      try {
        const [data, prescriptions] = await Promise.all([
          apiRequest<AppointmentItem[]>(`/api/appointments?patientId=${patientId}`),
          apiRequest<PrescriptionDoctorSource[]>(`/api/prescriptions?patientId=${patientId}`),
        ])
        if (cancelled) return
        setAppointments(data)
        setPrescriptionDoctors(prescriptions ?? [])
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load appointments"
        toast.error("Failed to load appointments", { description: msg })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [patientId])

  const mine = useMemo(
    () => appointments.slice().sort((a, b) => new Date(b.scheduledTime).getTime() - new Date(a.scheduledTime).getTime()),
    [appointments],
  )

  const upcoming = mine.filter((a) => {
    const s = a.status.toLowerCase()
    return s === "scheduled" || s === "confirmed" || s === "inprogress" || s === "in-progress"
  })
  const past = mine.filter((a) => {
    const s = a.status.toLowerCase()
    return s === "completed" || s === "cancelled" || s === "noshow" || s === "no-show"
  })

  const knownDoctors = useMemo(() => {
    const unique = new Map<number, string>()
    for (const a of appointments) {
      unique.set(a.doctorId, a.doctorName)
    }
    for (const p of prescriptionDoctors) {
      unique.set(p.doctorId, p.doctorName)
    }
    return Array.from(unique.entries()).map(([id, name]) => ({ id, name }))
  }, [appointments, prescriptionDoctors])

  const doctorName = (id: number) => knownDoctors.find((d) => d.id === id)?.name || `Doctor #${id}`

  const submit = async () => {
    if (!patientId || !date || !doctorId) return
    setSaving(true)
    try {
      const scheduledTime = new Date(`${date}T${time}:00`).toISOString()
      const payload = {
        patientId,
        doctorId: Number(doctorId),
        appointmentType: type,
        scheduledTime,
        duration: 30,
        notes: reason || null,
      }
      await apiRequest("/api/appointments", { method: "POST", body: payload })

      const refreshed = await apiRequest<AppointmentItem[]>(`/api/appointments?patientId=${patientId}`)
      setAppointments(refreshed)

      toast.success("Appointment booked")
      setOpen(false)
      setDate("")
      setReason("")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to book appointment"
      toast.error("Failed to book appointment", { description: msg })
    } finally {
      setSaving(false)
    }
  }

  const cancelAppointment = async (id: number) => {
    try {
      await apiRequest(`/api/appointments/${id}/cancel`, {
        method: "PUT",
        body: { cancellationReason: "Cancelled by patient via portal" },
      })
      if (!patientId) return
      const refreshed = await apiRequest<AppointmentItem[]>(`/api/appointments?patientId=${patientId}`)
      setAppointments(refreshed)
      toast.success("Appointment cancelled")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to cancel appointment"
      toast.error("Failed to cancel appointment", { description: msg })
    }
  }

  if (!patientId) return null

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-sans text-3xl font-bold">My Appointments</h1>
          <p className="text-muted-foreground">Book, reschedule, or cancel visits</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Book Appointment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Book New Appointment</DialogTitle>
              <DialogDescription>Choose doctor, type, and time slot.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3">
              <div className="grid gap-1">
                <Label htmlFor="doctor">Doctor</Label>
                <Select value={doctorId} onValueChange={setDoctorId}>
                  <SelectTrigger id="doctor">
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {knownDoctors.map((d) => (
                      <SelectItem key={d.id} value={String(d.id)}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {knownDoctors.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No doctors in your history yet. Enter a doctor ID from your clinic.
                  </p>
                )}
                {knownDoctors.length === 0 && (
                  <Input
                    id="doctor-id"
                    inputMode="numeric"
                    placeholder="Doctor ID (e.g. 12)"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value.replace(/\D/g, ""))}
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1">
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div className="grid gap-1">
                  <Label htmlFor="time">Time</Label>
                  <Input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                </div>
              </div>
              <div className="grid gap-1">
                <Label htmlFor="type">Type</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger id="type">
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
              <div className="grid gap-1">
                <Label htmlFor="reason">Reason</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Describe your concern"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={submit} disabled={!date || !reason || !doctorId || saving}>
                {saving ? "Booking..." : "Book"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming</CardTitle>
          <CardDescription>{upcoming.length} scheduled</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {loading && <p className="text-sm text-muted-foreground">Loading appointments...</p>}
          {upcoming.length === 0 && <p className="text-sm text-muted-foreground">No upcoming appointments.</p>}
          {upcoming.map((a) => (
            <div
              key={a.id}
              className="flex flex-col gap-3 rounded-md border border-border bg-card p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  {a.appointmentType.toLowerCase() === "telemedicine" ? <Video className="h-5 w-5" /> : <Calendar className="h-5 w-5" />}
                </div>
                <div>
                  <div className="font-medium">{a.appointmentType}</div>
                  <div className="text-sm text-muted-foreground">with {doctorName(a.doctorId)}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{a.notes || "—"}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right text-sm">
                  <div className="flex items-center gap-1 justify-end">
                    <Clock className="h-3 w-3" />
                    {new Date(a.scheduledTime).toLocaleString("en-ZA", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <Badge variant="outline" className="mt-1">
                    {a.status}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => cancelAppointment(a.id)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Past</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {past.length === 0 && <p className="text-sm text-muted-foreground">No past appointments.</p>}
          {past.map((a) => (
            <div key={a.id} className="flex items-center justify-between rounded-md border border-border p-3 text-sm">
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="font-medium">{a.appointmentType}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(a.scheduledTime).toLocaleDateString("en-ZA")} &middot; {doctorName(a.doctorId)}
                  </div>
                </div>
              </div>
              <Badge variant="secondary">{a.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

