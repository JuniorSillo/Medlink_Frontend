export type Role = "receptionist" | "nurse" | "doctor" | "admin" | "patient"

export interface User {
  id: string
  name: string
  role: Role
  email: string
  department?: string
  avatar?: string
  patientId?: string
}

export type SatsLevel = "red" | "orange" | "yellow" | "green" | "blue"

export interface Vitals {
  recordedAt: string
  recordedBy?: string
  systolic: number // mmHg
  diastolic: number
  heartRate: number // bpm
  respiratoryRate: number // rpm
  temperature: number // °C
  spo2: number // %
  bloodGlucose?: number // mmol/L
  avpu?: "A" | "V" | "P" | "U"
  mobility?: "walking" | "stretcher" | "immobile"
  trauma?: boolean
  painScore?: number // 0-10
}

export interface TriageAssessment {
  id: string
  patientId: string
  performedBy: string
  performedAt: string
  vitals: Vitals
  tews: number
  level: SatsLevel
  discriminators: string[]
  notes?: string
}

export interface Patient {
  id: string
  fileNumber: string
  firstName: string
  lastName: string
  idNumber: string // SA ID
  dob: string
  gender: "male" | "female" | "other"
  phone: string
  province: string
  address: string
  medicalAidNumber?: string
  chronicConditions: string[]
  allergies: string[]
  bloodType?: string
  nextOfKin: { name: string; phone: string; relation: string }
  registeredAt: string
  status: "waiting" | "in-triage" | "in-consultation" | "admitted" | "discharged" | "scheduled"
  currentSats?: SatsLevel
  assignedDoctor?: string
  assignedWard?: string
  arrivalTime?: string
}

export interface Prescription {
  id: string
  patientId: string
  prescribedBy: string
  prescribedAt: string
  medications: {
    name: string
    dose: string
    frequency: string
    duration: string
    instructions?: string
  }[]
  status: "active" | "completed" | "cancelled"
  diagnosis?: string
  interactions?: string[]
}

export interface AdherenceLog {
  id: string
  patientId: string
  prescriptionId: string
  medication: string
  date: string // ISO date
  taken: boolean
  scheduledTime: string
  takenAt?: string
}

export interface MedicationReminder {
  id: string
  patientId: string
  medication: string
  dose: string
  times: string[] // HH:mm
  enabled: boolean
  nextDue?: string
}

export interface Appointment {
  id: string
  patientId: string
  doctorId: string
  date: string // ISO
  duration: number // minutes
  type: "consultation" | "follow-up" | "telemedicine" | "lab" | "imaging"
  department: string
  reason: string
  status: "scheduled" | "checked-in" | "completed" | "cancelled" | "no-show"
  notes?: string
}

export interface MedicalRecord {
  id: string
  patientId: string
  date: string
  doctorId: string
  type: "consultation" | "lab-result" | "imaging" | "surgery" | "discharge-summary" | "note"
  title: string
  summary: string
  icd10?: string
  attachments?: { name: string; type: string }[]
}

export interface ChatMessage {
  id: string
  conversationId: string
  senderId: string
  text: string
  timestamp: string
  read: boolean
}

export interface Conversation {
  id: string
  participantIds: string[]
  title: string
  lastMessage?: string
  lastAt?: string
  type: "direct" | "group" | "patient"
}

export interface InventoryItem {
  id: string
  name: string
  category: "medication" | "consumable" | "equipment" | "ppe"
  sku: string
  stock: number
  minStock: number
  unit: string
  expiryDate?: string
  supplier?: string
  costPerUnit: number
}

export interface AuditLog {
  id: string
  timestamp: string
  actorId: string
  actorRole: Role
  action: string
  target?: string
  details?: string
  severity: "info" | "warning" | "critical"
}

export interface Diagnosis {
  condition: string
  confidence: number
  icd10: string
  recommendations: string[]
}
