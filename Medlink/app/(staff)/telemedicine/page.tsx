"use client"

import { useState } from "react"
import { useApp } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Video, Mic, MicOff, VideoOff, PhoneOff, MessageCircle, Signal, Wifi, WifiOff } from "lucide-react"

export default function TelemedicinePage() {
  const { appointments, patients, users, currentUser } = useApp()
  const [inCall, setInCall] = useState<string | null>(null)
  const [micOn, setMicOn] = useState(true)
  const [videoOn, setVideoOn] = useState(true)

  const teleAppts = appointments.filter((a) => a.type === "telemedicine")

  if (inCall) {
    const apt = appointments.find((a) => a.id === inCall)
    const patient = patients.find((p) => p.id === apt?.patientId)
    const callerInitials =
      currentUser?.name.split(" ").map((n) => n[0]).join("").slice(0, 2) || "ME"
    return (
      <div className="flex flex-col h-[calc(100vh-4rem)] bg-neutral-950">
        <div className="flex-1 relative flex items-center justify-center">
          <div className="text-center text-white/85">
            <Avatar className="w-32 h-32 mx-auto mb-4 border-4 border-white/20">
              <AvatarFallback className="text-4xl bg-primary text-primary-foreground">
                {patient?.firstName[0]}
                {patient?.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <h2 className="text-2xl font-semibold">
              {patient?.firstName} {patient?.lastName}
            </h2>
            <p className="text-sm text-white/60 mt-1">Connected • 04:23</p>
            <div className="flex items-center justify-center gap-2 mt-3">
              <Signal className="w-4 h-4 text-success" />
              <span className="text-xs">
                Low-bandwidth mode: 128 kbps audio + SD video
              </span>
            </div>
          </div>

          <div className="absolute top-4 right-4 w-48 h-32 rounded-lg bg-neutral-800 border border-white/10 flex items-center justify-center">
            <Avatar className="w-12 h-12">
              <AvatarFallback className="bg-secondary text-secondary-foreground text-sm">
                {callerInitials}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 p-6 bg-neutral-900">
          <Button
            size="lg"
            variant={micOn ? "secondary" : "destructive"}
            className="rounded-full w-14 h-14 p-0"
            onClick={() => setMicOn(!micOn)}
            aria-label="Toggle microphone"
          >
            {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </Button>
          <Button
            size="lg"
            variant={videoOn ? "secondary" : "destructive"}
            className="rounded-full w-14 h-14 p-0"
            onClick={() => setVideoOn(!videoOn)}
            aria-label="Toggle camera"
          >
            {videoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
          </Button>
          <Button size="lg" variant="secondary" className="rounded-full w-14 h-14 p-0" aria-label="Chat">
            <MessageCircle className="w-5 h-5" />
          </Button>
          <Button
            size="lg"
            variant="destructive"
            className="rounded-full w-14 h-14 p-0"
            onClick={() => setInCall(null)}
            aria-label="End call"
          >
            <PhoneOff className="w-5 h-5" />
          </Button>
        </div>
      </div>
    )
  }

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
              Stable
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Fallback Mode</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              <WifiOff className="w-5 h-5 text-amber-500" />
              SMS + Audio
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Avg Duration</CardDescription>
            <CardTitle className="text-3xl">12m</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Video Consultations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            {teleAppts.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No telemedicine appointments
              </p>
            )}
            {teleAppts.map((apt) => {
              const patient = patients.find((p) => p.id === apt.patientId)
              const doc = users.find((u) => u.id === apt.doctorId)
              return (
                <div
                  key={apt.id}
                  className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 rounded-lg border border-border bg-card p-4"
                >
                  <Avatar>
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {patient?.firstName[0]}
                      {patient?.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {patient?.firstName} {patient?.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground truncate">
                      {apt.reason} • {doc?.name}
                    </p>
                  </div>
                  <div className="text-right hidden md:block">
                    <p className="text-sm font-medium">
                      {new Date(apt.date).toLocaleTimeString("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(apt.date).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="outline" className="gap-1">
                    <Signal className="w-3 h-3 text-success" />
                    Ready
                  </Badge>
                  <Button onClick={() => setInCall(apt.id)}>
                    <Video className="w-4 h-4 mr-2" />
                    Start
                  </Button>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
