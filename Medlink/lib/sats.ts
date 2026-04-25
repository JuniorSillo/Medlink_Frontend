import type { SatsLevel, Vitals } from "./types"

export const SATS_INFO: Record<
  SatsLevel,
  { label: string; target: string; colorVar: string; hex: string; priority: number }
> = {
  red: { label: "Emergency", target: "Immediate", colorVar: "var(--sats-red)", hex: "#d64545", priority: 1 },
  orange: { label: "Very Urgent", target: "< 10 min", colorVar: "var(--sats-orange)", hex: "#f08c2e", priority: 2 },
  yellow: { label: "Urgent", target: "< 60 min", colorVar: "var(--sats-yellow)", hex: "#e4b400", priority: 3 },
  green: { label: "Routine", target: "< 240 min", colorVar: "var(--sats-green)", hex: "#2e9e5a", priority: 4 },
  blue: { label: "Deceased", target: "Mortuary", colorVar: "var(--sats-blue)", hex: "#2b6cb0", priority: 5 },
}

// Score each vital per SATS TEWS (Triage Early Warning Score) adult scale (simplified but realistic).
function scoreSystolic(sbp: number): number {
  if (sbp < 70) return 3
  if (sbp < 80) return 2
  if (sbp < 100) return 1
  if (sbp > 220) return 3
  if (sbp > 200) return 2
  if (sbp > 180) return 1
  return 0
}
function scoreHR(hr: number): number {
  if (hr < 40) return 3
  if (hr < 50) return 2
  if (hr < 60) return 1
  if (hr > 140) return 3
  if (hr > 130) return 2
  if (hr > 110) return 1
  return 0
}
function scoreRR(rr: number): number {
  if (rr < 9) return 3
  if (rr > 36) return 3
  if (rr > 30) return 2
  if (rr > 20) return 1
  return 0
}
function scoreTemp(t: number): number {
  if (t < 35) return 2
  if (t >= 38.5) return 2
  if (t >= 38) return 1
  return 0
}
function scoreAVPU(a?: "A" | "V" | "P" | "U"): number {
  if (!a || a === "A") return 0
  if (a === "V") return 1
  if (a === "P") return 2
  return 3
}
function scoreMobility(m?: "walking" | "stretcher" | "immobile"): number {
  if (!m || m === "walking") return 0
  if (m === "stretcher") return 1
  return 3
}
function scoreTrauma(t?: boolean): number {
  return t ? 1 : 0
}
function scoreSpO2(s: number): number {
  if (s < 90) return 3
  if (s < 92) return 2
  if (s < 95) return 1
  return 0
}

export function computeTEWS(v: Vitals): number {
  return (
    scoreSystolic(v.systolic) +
    scoreHR(v.heartRate) +
    scoreRR(v.respiratoryRate) +
    scoreTemp(v.temperature) +
    scoreAVPU(v.avpu) +
    scoreMobility(v.mobility) +
    scoreTrauma(v.trauma) +
    scoreSpO2(v.spo2)
  )
}

export function levelFromTEWS(tews: number, discriminators: string[] = []): SatsLevel {
  // Red discriminators override
  const lower = discriminators.map((d) => d.toLowerCase())
  if (lower.some((d) => ["cardiac arrest", "apnoea", "unconscious", "severe bleeding"].includes(d))) return "red"
  if (tews >= 7) return "red"
  if (tews >= 5) return "orange"
  if (tews >= 3) return "yellow"
  return "green"
}

export function assessTriage(v: Vitals, discriminators: string[] = []) {
  const tews = computeTEWS(v)
  const level = levelFromTEWS(tews, discriminators)
  return { tews, level }
}

export const RED_DISCRIMINATORS = [
  "Cardiac arrest",
  "Apnoea",
  "Unconscious",
  "Severe bleeding",
  "Seizing",
  "Airway compromise",
]
export const ORANGE_DISCRIMINATORS = [
  "Chest pain",
  "Stroke symptoms",
  "Severe pain (8-10)",
  "Severe shortness of breath",
  "Active labour",
  "Poisoning",
]
export const YELLOW_DISCRIMINATORS = ["Moderate pain (4-7)", "Persistent vomiting", "Head injury (alert)", "Fever >39°C"]
export const GREEN_DISCRIMINATORS = ["Minor injury", "Chronic symptoms", "Prescription refill", "Minor pain (1-3)"]
