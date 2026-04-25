// Rule-based clinical decision support.
// NOT a replacement for clinical judgement — provides differential suggestions
// weighted by South African disease burden (TB, HIV, Malaria, NCDs).

export type Differential = {
  condition: string
  probability: number // 0-1
  urgency: "routine" | "priority" | "urgent"
  rationale: string
  recommendedActions: string[]
  icd10?: string
}

const SYMPTOM_RULES: Array<{
  match: (s: string[]) => boolean
  differentials: Differential[]
}> = [
  {
    match: (s) => s.includes("cough") && s.includes("fever") && (s.includes("night sweats") || s.includes("weight loss")),
    differentials: [
      {
        condition: "Pulmonary Tuberculosis",
        probability: 0.72,
        urgency: "urgent",
        rationale: "Classic TB triad: cough >2wks, fever, night sweats/weight loss. High prevalence in SA.",
        recommendedActions: ["Sputum GeneXpert MTB/RIF", "Chest X-ray", "HIV test", "Isolate pending results"],
        icd10: "A15.0",
      },
      {
        condition: "Community-Acquired Pneumonia",
        probability: 0.45,
        urgency: "priority",
        rationale: "Fever and productive cough without chronicity markers",
        recommendedActions: ["CXR", "CBC + CRP", "Empirical amoxicillin"],
        icd10: "J18.9",
      },
    ],
  },
  {
    match: (s) => s.includes("fever") && s.includes("headache") && s.includes("chills"),
    differentials: [
      {
        condition: "Malaria (P. falciparum suspected)",
        probability: 0.65,
        urgency: "urgent",
        rationale: "Fever + rigors + headache — check travel to endemic areas (Limpopo/Mpumalanga)",
        recommendedActions: ["Rapid malaria test (RDT)", "Blood smear x3", "Full blood count"],
        icd10: "B50.9",
      },
      {
        condition: "Viral Syndrome",
        probability: 0.4,
        urgency: "routine",
        rationale: "Nonspecific viral prodrome",
        recommendedActions: ["Supportive care", "Reassess in 48h"],
      },
    ],
  },
  {
    match: (s) => s.includes("chest pain") && (s.includes("shortness of breath") || s.includes("sweating")),
    differentials: [
      {
        condition: "Acute Coronary Syndrome",
        probability: 0.58,
        urgency: "urgent",
        rationale: "Chest pain + dyspnoea/diaphoresis — rule out MI",
        recommendedActions: ["12-lead ECG within 10 min", "Troponin", "Aspirin 300mg", "Resuscitation bay"],
        icd10: "I21.9",
      },
      {
        condition: "Pulmonary Embolism",
        probability: 0.28,
        urgency: "urgent",
        rationale: "Pleuritic pain with dyspnoea — consider PE",
        recommendedActions: ["D-dimer", "CT pulmonary angiogram", "Oxygen if SpO2 <94%"],
      },
    ],
  },
  {
    match: (s) => s.includes("diarrhea") && s.includes("vomiting"),
    differentials: [
      {
        condition: "Acute Gastroenteritis",
        probability: 0.7,
        urgency: "routine",
        rationale: "Typical viral/bacterial gastroenteritis presentation",
        recommendedActions: ["Oral rehydration (ORS)", "Assess dehydration", "Stool MC&S if persistent"],
        icd10: "A09",
      },
      {
        condition: "Cholera (if outbreak area)",
        probability: 0.2,
        urgency: "urgent",
        rationale: "Watery diarrhoea — notify if epidemic link",
        recommendedActions: ["IV fluids", "Stool culture", "Notify district health"],
      },
    ],
  },
  {
    match: (s) => s.includes("headache") && s.includes("stiff neck"),
    differentials: [
      {
        condition: "Meningitis",
        probability: 0.62,
        urgency: "urgent",
        rationale: "Classic meningism — do not delay",
        recommendedActions: ["Lumbar puncture (exclude raised ICP)", "IV ceftriaxone empirically", "Blood cultures"],
        icd10: "G03.9",
      },
    ],
  },
  {
    match: (s) => s.includes("fatigue") && s.includes("weight loss"),
    differentials: [
      {
        condition: "HIV/AIDS (undiagnosed or advanced)",
        probability: 0.48,
        urgency: "priority",
        rationale: "Constitutional symptoms — screen per SA guidelines",
        recommendedActions: ["HIV rapid test + confirmatory", "CD4 count", "Screen for TB"],
        icd10: "B24",
      },
      {
        condition: "Type 2 Diabetes Mellitus",
        probability: 0.35,
        urgency: "routine",
        rationale: "Weight loss with fatigue — check glucose",
        recommendedActions: ["Random glucose", "HbA1c", "Urine dipstick for ketones"],
      },
    ],
  },
]

export function runDiagnostics(symptoms: string[]): Differential[] {
  const normalized = symptoms.map((s) => s.toLowerCase().trim())
  const results: Differential[] = []
  const seen = new Set<string>()

  for (const rule of SYMPTOM_RULES) {
    if (rule.match(normalized)) {
      for (const d of rule.differentials) {
        if (!seen.has(d.condition)) {
          seen.add(d.condition)
          results.push(d)
        }
      }
    }
  }

  if (results.length === 0) {
    results.push({
      condition: "Insufficient data for differential",
      probability: 0,
      urgency: "routine",
      rationale: "No rule match. Additional history and examination required.",
      recommendedActions: ["Complete history", "Full examination", "Consider basic labs"],
    })
  }

  return results.sort((a, b) => b.probability - a.probability)
}

export const COMMON_SYMPTOMS = [
  "fever", "cough", "headache", "chest pain", "shortness of breath", "fatigue",
  "weight loss", "night sweats", "diarrhea", "vomiting", "chills", "stiff neck",
  "abdominal pain", "rash", "dizziness", "sweating",
]
