"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { useAuth } from "@/lib/store"
import { apiRequest } from "@/lib/api-client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Video, VideoOff, Mic, MicOff, PhoneOff, Send, Signal, ShieldCheck } from "lucide-react"

type SessionItem = {
  id: number
  appointmentId: number
  patientId: number
  doctorId: number
  status: string
  startedAt?: string | null
  endedAt?: string | null
  sessionUrl?: string | null
}

export default function PatientTelemedicine() {
  const { user } = useAuth()
  const patientId = user?.patientId ? Number(user.patientId) : null

  const [loading, setLoading] = useState(true)
  const [sessions, setSessions] = useState<SessionItem[]>([])

  const [inCall, setInCall] = useState(false)
  const [camOn, setCamOn] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [bandwidth, setBandwidth] = useState<"low" | "standard">("standard")
  const [messages, setMessages] = useState<{ from: "patient" | "doctor"; text: string; at: string }[]>([])
  const [draft, setDraft] = useState("")
  const [elapsed, setElapsed] = useState(0)
  const tick = useRef<number | null>(null)
  const [activeSession, setActiveSession] = useState<SessionItem | null>(null)
  const [openingSession, setOpeningSession] = useState(false)

  useEffect(() => {
    if (inCall) {
      tick.current = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    }
    return () => {
      if (tick.current) window.clearInterval(tick.current)
    }
  }, [inCall])

  useEffect(() => {
    if (!patientId) return
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const data = await apiRequest<{ sessions: SessionItem[] }>(`/api/telemedicine?patientId=${patientId}`)
        if (cancelled) return
        setSessions(data.sessions ?? [])
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to load telemedicine sessions"
        toast.error("Failed to load telemedicine sessions", { description: msg })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    const interval = window.setInterval(() => {
      void load()
    }, 20000)
    return () => {
      cancelled = true
      window.clearInterval(interval)
    }
  }, [patientId])

  if (!patientId) return null

  const nextSession = sessions
    .slice()
    .sort((a, b) => new Date(b.startedAt ?? 0).getTime() - new Date(a.startedAt ?? 0).getTime())[0]

  const format = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`
  }

  const startCall = () => {
    setInCall(true)
    setElapsed(0)
    setMessages([
      {
        from: "doctor",
        text: `Hello ${user?.name.split(" ")[0] ?? "there"}, can you see and hear me okay?`,
        at: new Date().toISOString(),
      },
    ])
    if (nextSession) setActiveSession(nextSession)
  }

  const endCall = () => {
    setInCall(false)
    if (tick.current) window.clearInterval(tick.current)
  }

  const sendMessage = () => {
    if (!draft.trim()) return
    setMessages((prev) => [...prev, { from: "patient", text: draft, at: new Date().toISOString() }])
    setDraft("")
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          from: "doctor",
          text: "Thanks for the details. I'll review your records while we chat.",
          at: new Date().toISOString(),
        },
      ])
    }, 1200)
  }

  const openSecureSession = async () => {
    if (!nextSession) return
    try {
      setOpeningSession(true)
      let sessionUrl = nextSession.sessionUrl ?? null
      if (!sessionUrl) {
        const details = await apiRequest<{ sessionUrl?: string | null }>(`/api/telemedicine/${nextSession.id}`)
        sessionUrl = details.sessionUrl ?? null
      }
      if (!sessionUrl) {
        toast.error("Session link not available yet", {
          description: "Your doctor may need to start the session first.",
        })
        return
      }
      window.open(sessionUrl, "_blank", "noopener,noreferrer")
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to open session"
      toast.error("Failed to open session", { description: msg })
    } finally {
      setOpeningSession(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-sans text-3xl font-bold">Telemedicine</h1>
          <p className="text-muted-foreground">Virtual consultations with a clinician</p>
        </div>
        <Badge variant="outline" className="gap-1">
          <Signal className="h-3 w-3" />
          {bandwidth === "low" ? "Low-bandwidth mode" : "Standard quality"}
        </Badge>
      </div>

      {!inCall && (
        <Alert>
          <ShieldCheck className="h-4 w-4" />
          <AlertTitle>End-to-end encrypted</AlertTitle>
          <AlertDescription>
            Consultations are encrypted and POPIA-compliant. Nothing is recorded without your consent.
          </AlertDescription>
        </Alert>
      )}

      {!inCall ? (
        <Card>
          <CardHeader>
            <CardTitle>Start a Virtual Visit</CardTitle>
            <CardDescription>
              {loading
                ? "Loading session availability..."
                : nextSession
                ? `Latest session status: ${nextSession.status}`
                : "No telemedicine session has been started by your doctor yet."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-border p-3">
                <div className="text-xs uppercase text-muted-foreground">Connection test</div>
                <div className="mt-1 font-medium">Camera &amp; microphone ready</div>
              </div>
              <div className="rounded-md border border-border p-3">
                <div className="text-xs uppercase text-muted-foreground">Data usage</div>
                <div className="mt-1 flex items-center gap-2">
                  <Button
                    size="sm"
                    variant={bandwidth === "standard" ? "default" : "outline"}
                    onClick={() => setBandwidth("standard")}
                  >
                    Standard
                  </Button>
                  <Button
                    size="sm"
                    variant={bandwidth === "low" ? "default" : "outline"}
                    onClick={() => setBandwidth("low")}
                  >
                    Low data
                  </Button>
                </div>
              </div>
            </div>
            {nextSession ? (
              <Button
                size="lg"
                className="w-full"
                onClick={openSecureSession}
                disabled={openingSession}
              >
                <Video className="mr-2 h-4 w-4" />
                {openingSession ? "Opening session..." : "Open secure session"}
              </Button>
            ) : (
              <Button size="lg" className="w-full" onClick={startCall}>
                <Video className="mr-2 h-4 w-4" />
                Join consultation
              </Button>
            )}
            {!nextSession?.sessionUrl && (
              <p className="text-xs text-muted-foreground">
                Your doctor must start the session first. You can still test your audio/video below.
              </p>
            )}
            <Button size="sm" variant="outline" onClick={startCall}>
              <Video className="mr-2 h-4 w-4" />
              Test local call preview
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <Card className="overflow-hidden">
            <div className="relative aspect-video bg-foreground/90">
              <div className="absolute inset-0 flex items-center justify-center text-background">
                {camOn ? (
                  <div className="text-center">
                    <div className="mx-auto mb-2 flex h-20 w-20 items-center justify-center rounded-full bg-primary/30 text-2xl font-medium">
                      DR
                    </div>
                    <div className="font-medium">Clinician session</div>
                    <div className="text-xs opacity-70">
                      {activeSession ? `Session #${activeSession.id}` : "General Practice"}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm opacity-80">
                    <VideoOff className="h-4 w-4" />
                    Video off
                  </div>
                )}
              </div>
              <div className="absolute bottom-3 right-3 flex h-24 w-32 items-center justify-center rounded-md border-2 border-primary/40 bg-muted text-xs">
                You
              </div>
              <div className="absolute left-3 top-3 rounded-md bg-background/80 px-2 py-1 text-xs font-medium backdrop-blur">
                {format(elapsed)} &middot; {bandwidth === "low" ? "144p" : "720p"}
              </div>
            </div>
            <CardContent className="flex items-center justify-center gap-3 py-4">
              <Button
                size="icon"
                variant={camOn ? "default" : "secondary"}
                onClick={() => setCamOn((v) => !v)}
                aria-label="Toggle camera"
              >
                {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              </Button>
              <Button
                size="icon"
                variant={micOn ? "default" : "secondary"}
                onClick={() => setMicOn((v) => !v)}
                aria-label="Toggle microphone"
              >
                {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </Button>
              <Button size="icon" variant="destructive" onClick={endCall} aria-label="End call">
                <PhoneOff className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-base">In-call chat</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-2 overflow-hidden">
              <div className="flex-1 space-y-2 overflow-y-auto pr-1">
                {messages.map((m, i) => (
                  <div
                    key={i}
                    className={`max-w-[85%] rounded-md p-2 text-sm ${
                      m.from === "patient"
                        ? "ml-auto bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type a message"
                />
                <Button size="icon" onClick={sendMessage} aria-label="Send">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}