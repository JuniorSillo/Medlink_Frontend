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
import { Brain, AlertTriangle, Sparkles, ShieldAlert, Info } from "lucide-react"

export default function DiagnosticsPage() {
  const [selected, setSelected] = useState<string[]>([])
  const [results, setResults] = useState<Differential[] | null>(null)

  const toggle = (s: string) => {
    setSelected((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
  }

  const analyze = () => {
    setResults(runDiagnostics(selected))
  }

  const urgencyColor = (u: Differential["urgency"]) =>
    u === "urgent" ? "bg-destructive text-destructive-foreground" :
    u === "priority" ? "bg-chart-4 text-foreground" :
    "bg-chart-2 text-background"

  return (
    <div className="p-6 md:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Brain className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Clinical Decision Support</h1>
          <p className="text-muted-foreground mt-1">Differential diagnosis engine tuned for SA disease burden</p>
        </div>
      </div>

      <Alert className="mb-6">
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>Clinical Decision Support — not a replacement for clinical judgement</AlertTitle>
        <AlertDescription>
          Suggestions are rule-based and intended to aid differential reasoning. All decisions rest with the qualified clinician.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Presenting Symptoms</CardTitle>
            <CardDescription>Select all that apply</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {COMMON_SYMPTOMS.map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <Checkbox
                    id={s}
                    checked={selected.includes(s)}
                    onCheckedChange={() => toggle(s)}
                  />
                  <Label htmlFor={s} className="capitalize cursor-pointer">{s}</Label>
                </div>
              ))}
            </div>
            <Button className="mt-6 w-full" onClick={analyze} disabled={selected.length === 0}>
              <Sparkles className="w-4 h-4 mr-2" />
              Run Differential Analysis
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Differential Diagnoses</CardTitle>
            <CardDescription>Ranked by probability • weighted for local epidemiology</CardDescription>
          </CardHeader>
          <CardContent>
            {!results && (
              <div className="flex h-[400px] flex-col items-center justify-center text-center text-muted-foreground">
                <Info className="w-8 h-8 mb-3 opacity-50" />
                <p className="text-sm">Select symptoms and run analysis</p>
              </div>
            )}
            {results && (
              <div className="space-y-4">
                {results.map((d, i) => (
                  <div key={i} className="rounded-lg border border-border bg-card p-4">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="font-semibold">{d.condition}</h3>
                          {d.icd10 && <Badge variant="outline" className="text-xs">ICD-10 {d.icd10}</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{d.rationale}</p>
                      </div>
                      <Badge className={urgencyColor(d.urgency)}>
                        {d.urgency === "urgent" && <AlertTriangle className="w-3 h-3 mr-1" />}
                        {d.urgency}
                      </Badge>
                    </div>
                    {d.probability > 0 && (
                      <div className="mb-3">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-muted-foreground">Probability</span>
                          <span className="font-medium tabular-nums">{Math.round(d.probability * 100)}%</span>
                        </div>
                        <Progress value={d.probability * 100} className="h-1.5" />
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">Recommended actions</p>
                      <ul className="space-y-1">
                        {d.recommendedActions.map((a, j) => (
                          <li key={j} className="text-sm flex items-start gap-2">
                            <span className="text-primary mt-1">•</span>
                            <span>{a}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
