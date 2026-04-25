"use client"

import { useState } from "react"
import { useApp, useAuth } from "@/lib/store"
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
import type { Appointment } from "@/lib/types"

export default function PatientAppointments() {
  const { user } = useAuth()
  const { appointments, addAppointment, updateAppointment, users } = useApp()

  const [open, setOpen] = useState(false)
  const [department, setDepartment] = useState("General Practice")
  const [doctorId, setDoctorId] = useState("")
  const [type, setType] = useState<Appointment["type"]>("consultation")
  const [date, setDate] = useState("")
  const [time, setTime] = useState("10:00")
  const [reason, setReason] = useState("")

  if (!user?.patientId) return null
  const mine = appointments
    .filter((a) => a.patientId === user.patientId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const upcoming = mine.filter((a) => a.status === "scheduled" || a.status === "checked-in")
  const past = mine.filter((a) => a.status === "completed" || a.status === "cancelled" || a.status === "no-show")

  const doctors = users.filter((u) => u.role === "doctor")

  const doctorName = (id: string) => users.find((u) => u.id === id)?.name || "Unassigned"

  const submit = () => {
    if (!user.patientId || !date) return
    const iso = new Date(`${date}T${time}:00`).toISOString()
    addAppointment({
      id: `appt-${Date.now()}`,
      patientId: user.patientId,
      doctorId: doctorId || doctors[0]?.id || "u-doc1",
      date: iso,
      duration: 30,
      type,
      department,
      reason,
      status: "scheduled",
    })
    setOpen(false)
    setDate("")
    setReason("")
  }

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
              <DialogDescription>Choose a department, doctor, and time slot.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-3">
              <div className="grid gap-1">
                <Label htmlFor="dept">Department</Label>
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger id="dept">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General Practice">General Practice</SelectItem>
                    <SelectItem value="Cardiology">Cardiology</SelectItem>
                    <SelectItem value="Paediatrics">Paediatrics</SelectItem>
                    <SelectItem value="Maternity">Maternity</SelectItem>
                    <SelectItem value="HIV/TB Clinic">HIV/TB Clinic</SelectItem>
                    <SelectItem value="Chronic Care">Chronic Care</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1">
                <Label htmlFor="doctor">Doctor</Label>
                <Select value={doctorId} onValueChange={setDoctorId}>
                  <SelectTrigger id="doctor">
                    <SelectValue placeholder="Any available" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name} {d.department ? `— ${d.department}` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                <Select value={type} onValueChange={(v) => setType(v as Appointment["type"])}>
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="consultation">In-person consultation</SelectItem>
                    <SelectItem value="follow-up">Follow-up</SelectItem>
                    <SelectItem value="telemedicine">Telemedicine</SelectItem>
                    <SelectItem value="lab">Lab</SelectItem>
                    <SelectItem value="imaging">Imaging</SelectItem>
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
              <Button onClick={submit} disabled={!date || !reason}>
                Book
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
          {upcoming.length === 0 && <p className="text-sm text-muted-foreground">No upcoming appointments.</p>}
          {upcoming.map((a) => (
            <div
              key={a.id}
              className="flex flex-col gap-3 rounded-md border border-border bg-card p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                  {a.type === "telemedicine" ? <Video className="h-5 w-5" /> : <Calendar className="h-5 w-5" />}
                </div>
                <div>
                  <div className="font-medium">{a.department}</div>
                  <div className="text-sm text-muted-foreground">with {doctorName(a.doctorId)}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{a.reason}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right text-sm">
                  <div className="flex items-center gap-1 justify-end">
                    <Clock className="h-3 w-3" />
                    {new Date(a.date).toLocaleString("en-ZA", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <Badge variant="outline" className="mt-1">
                    {a.type}
                  </Badge>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateAppointment(a.id, { status: "cancelled" })}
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
                  <div className="font-medium">{a.department}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(a.date).toLocaleDateString("en-ZA")} &middot; {doctorName(a.doctorId)}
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
