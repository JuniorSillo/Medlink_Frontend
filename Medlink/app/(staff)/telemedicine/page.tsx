"use client"

import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { useAuth } from "@/lib/store"
import { apiRequest } from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Video, Signal, Wifi, WifiOff, ExternalLink, PhoneOff } from "lucide-react"

type AppointmentItem = {
  id: number
  patientId: number
  patientName: string
  doctorId: number
  doctorName: string
  appointmentType: string
  scheduledTime: string
  status: string
  notes?: string | null
}

type SessionItem = {
  id: number
  appointmentId: number
  patientId: number
  doctorId: number
  status: string
  startedAt?: string | null
  endedAt?: string | null
}

type SessionDetails = SessionItem & {
  sessionUrl?: string | null
}

export default function TelemedicinePage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [startingAppointmentId, setStartingAppointmentId] = useState<number | null>(null)
  const [endingSessionId, setEndingSessionId] = useState<number | null>(null)
  const [appointments, setAppointments] = useState<AppointmentItem[]>([])
  const [sessions, setSessions] = useState<SessionItem[]>([])

  const canManageSessions = user?.role === "doctor" || user?.role === "admin"

  const loadData = async () => {
    setLoading(true)
    try {
      const [appointmentData, sessionData] = await Promise.all([
        apiRequest<AppointmentItem[]>("/api/appointments"),
        apiRequest<{ sessions: SessionItem[] }>("/api/telemedicine"),
      ])
      setAppointments(appointmentData ?? [])
      setSessions(sessionData.sessions ?? [])
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load telemedicine data"
      toast.error("Failed to load telemedicine data", { description: msg })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!canManageSessions) return
    void loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canManageSessions])

  const teleAppts = useMemo(
    () => appointments.filter((a) => a.appointmentType.toLowerCase() === "telemedicine"),
    [appointments],
  )
  const activeSessions = useMemo(
    () => sessions.filter((s) => s.status.toLowerCase() === "in-progress"),
    [sessions],
  )
  const completedSessions = useMemo(
    () => sessions.filter((s) => s.status.toLowerCase() === "completed"),
    [sessions],
  )
  const avgDuration = useMemo(() => {
    const ended = sessions.filter((s) => s.startedAt && s.endedAt)
    if (ended.length === 0) return "0m"
    const totalMinutes = ended.reduce((sum, s) => {
      const start = new Date(s.startedAt as string).getTime()
      const end = new Date(s.endedAt as string).getTime()
      if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return sum
      return sum + (end - start) / 60000
    }, 0)
    return `${Math.round(totalMinutes / ended.length)}m`
  }, [sessions])

  const activeByAppointmentId = useMemo(() => {
    const map = new Map<number, SessionItem>()
    for (const session of activeSessions) map.set(session.appointmentId, session)
    return map
  }, [activeSessions])

  const startSession = async (appointmentId: number) => {
    try {
      setStartingAppointmentId(appointmentId)
      await apiRequest(`/api/telemedicine/${appointmentId}/start`, {
        method: "POST",
        body: { appointmentId, clinicId: null },
      })
      toast.success("Telemedicine session started")
      await loadData()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to start session"
      toast.error("Failed to start session", { description: msg })
    } finally {
      setStartingAppointmentId(null)
    }
  }

  const endSession = async (sessionId: number) => {
    try {
      setEndingSessionId(sessionId)
      await apiRequest(`/api/telemedicine/${sessionId}/end`, {
        method: "POST",
        body: { notes: "Ended from staff telemedicine portal" },
      })
      toast.success("Session ended")
      await loadData()
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to end session"
      toast.error("Failed to end session", { description: msg })
    } finally {
      setEndingSessionId(null)
    }
  }

  const openSession = async (sessionId: number) => {
    try {
      const details = await apiRequest<SessionDetails>(`/api/telemedicine/${sessionId}`)
      if (!details.sessionUrl) {
        toast.error("Session URL unavailable")
        return
      }
      window.open(details.sessionUrl, "_blank", "noopener,noreferrer")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to open session"
      toast.error("Failed to open session", { description: msg })
    }
  }

  if (!canManageSessions) return null

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Telemedicine</h1>
        <p className="text-muted-foreground mt-1">
          Video consultations optimised for rural bandwidth with SMS fallback
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Scheduled</CardDescription>
            <CardTitle className="text-3xl">{teleAppts.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Network Status</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Wifi className="w-5 h-5 text-success" />
              {activeSessions.length > 0 ? "Stable" : "Standby"}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Fallback Mode</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <WifiOff className="w-5 h-5 text-amber-500" />
              Video + SMS
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Avg Duration</CardDescription>
            <CardTitle className="text-3xl">{avgDuration}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Video Consultations</CardTitle>
        </CardHeader>
        <CardContent>
          {loading && (
            <p className="text-sm text-muted-foreground text-center py-8">
              Loading telemedicine appointments...
            </p>
          )}
          <div className="flex flex-col gap-3">
            {!loading && teleAppts.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No telemedicine appointments
              </p>
            )}
            {teleAppts.map((apt) => {
              const activeSession = activeByAppointmentId.get(apt.id)
              return (
                <div
                  key={apt.id}
                  className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 rounded-lg border border-border bg-card p-4"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {apt.patientName}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {apt.notes || "Telemedicine consultation"} • {apt.doctorName}
                    </p>
                  </div>
                  <div className="text-right hidden md:block">
                    <p className="text-sm font-medium">
                      {new Date(apt.scheduledTime).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(apt.scheduledTime).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="outline" className="gap-1">
                    <Signal className="w-3 h-3 text-success" />
                    {activeSession ? "In progress" : apt.status}
                  </Badge>
                  {activeSession ? (
                    <div className="flex items-center gap-2">
                      <Button variant="outline" onClick={() => openSession(activeSession.id)}>
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => endSession(activeSession.id)}
                        disabled={endingSessionId === activeSession.id}
                      >
                        <PhoneOff className="w-4 h-4 mr-2" />
                        {endingSessionId === activeSession.id ? "Ending..." : "End"}
                      </Button>
                    </div>
                  ) : (
                    <Button onClick={() => startSession(apt.id)} disabled={startingAppointmentId === apt.id}>
                      <Video className="w-4 h-4 mr-2" />
                      {startingAppointmentId === apt.id ? "Starting..." : "Start"}
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Session Summary</CardTitle>
          <CardDescription>Recent telemedicine activity from live backend data</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Active sessions: {activeSessions.length} • Completed sessions: {completedSessions.length}
        </CardContent>
      </Card>
    </div>
  )
}

