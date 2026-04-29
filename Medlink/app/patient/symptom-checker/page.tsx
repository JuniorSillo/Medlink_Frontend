"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { runDiagnostics, COMMON_SYMPTOMS, type Differential } from "@/lib/diagnostics"
import { Stethoscope, AlertTriangle, Sparkles, ShieldAlert } from "lucide-react"
import Link from "next/link"

export default function PatientSymptomChecker() {
  const [selected, setSelected] = useState<string[]>([])
  const [results, setResults] = useState<Differential[] | null>(null)

  const toggle = (s: string) =>
    setSelected((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))

  const analyze = () => setResults(runDiagnostics(selected))

  const urgencyClass = (u: Differential["urgency"]) =>
    u === "urgent"
      ? "bg-destructive text-destructive-foreground"
      : u === "priority"
        ? "bg-chart-4 text-foreground"
        : "bg-chart-2 text-background"

  const hasUrgent = results?.some((r) => r.urgency === "urgent")
  const topSuggestion = results?.[0]
  const appointmentType = hasUrgent ? "Telemedicine" : "Consultation"
  const bookingReason = results
    ? `Symptoms: ${selected.join(", ")}. Most likely concern: ${topSuggestion?.condition ?? "General consultation"}`
    : ""
  const bookingHref = `/patient/appointments?open=1&type=${encodeURIComponent(appointmentType)}&reason=${encodeURIComponent(bookingReason)}`

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-sans text-3xl font-bold">Symptom Checker</h1>
        <p className="text-muted-foreground">
          Get guidance based on your symptoms. This is not a diagnosis.
        </p>
      </div>

      <Alert>
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>Important</AlertTitle>
        <AlertDescription>
          This tool provides general guidance only. If you have severe symptoms such as chest pain, difficulty
          breathing, or loss of consciousness, seek emergency care immediately.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" />
              How are you feeling?
            </CardTitle>
            <CardDescription>Tick any symptoms you are experiencing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {COMMON_SYMPTOMS.map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <Checkbox id={`pt-${s}`} checked={selected.includes(s)} onCheckedChange={() => toggle(s)} />
                  <Label htmlFor={`pt-${s}`} className="capitalize cursor-pointer">
                    {s}
                  </Label>
                </div>
              ))}
            </div>
            <Button className="mt-6 w-full" onClick={analyze} disabled={selected.length === 0}>
              <Sparkles className="mr-2 h-4 w-4" />
              Analyse my symptoms
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Guidance</CardTitle>
            <CardDescription>Possible causes and what to do next</CardDescription>
          </CardHeader>
          <CardContent>
            {!results && (
              <p className="text-sm text-muted-foreground">
                Select your symptoms and tap &quot;Analyse&quot; to see guidance.
              </p>
            )}
            {results && hasUrgent && (
              <Alert className="mb-4 border-destructive bg-destructive/10">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <AlertTitle className="text-destructive">Seek urgent care</AlertTitle>
                <AlertDescription>
                  Your symptoms may require immediate medical attention. Go to the nearest emergency department or
                  dial 10177.
                </AlertDescription>
              </Alert>
            )}
            {results && (
              <div className="space-y-3">
                {results.map((d, i) => (
                  <div key={i} className="rounded-md border border-border bg-card p-3">
                    <div className="mb-2 flex items-start justify-between gap-3">
                      <div>
                        <div className="font-medium">{d.condition}</div>
                        <div className="text-xs text-muted-foreground">{d.rationale}</div>
                      </div>
                      <Badge className={urgencyClass(d.urgency)}>{d.urgency}</Badge>
                    </div>
                    {d.probability > 0 && (
                      <div className="mb-2">
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Likelihood</span>
                          <span>{Math.round(d.probability * 100)}%</span>
                        </div>
                        <Progress value={d.probability * 100} className="h-1.5" />
                      </div>
                    )}
                    <div className="text-xs">
                      <div className="mb-1 font-medium uppercase tracking-wide text-muted-foreground">
                        Suggested next steps
                      </div>
                      <ul className="ml-4 list-disc space-y-0.5">
                        {d.recommendedActions.map((a, j) => (
                          <li key={j}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
                <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                  <Button asChild className="flex-1">
                    <Link href={bookingHref}>Book appointment with summary</Link>
                  </Button>
                  <Button asChild variant="outline" className="flex-1">
                    <Link href="/patient/telemedicine">Start telemedicine</Link>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}