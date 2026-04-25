"use client"

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type {
  AdherenceLog,
  Appointment,
  AuditLog,
  ChatMessage,
  Conversation,
  InventoryItem,
  MedicalRecord,
  MedicationReminder,
  Patient,
  Prescription,
  Role,
  TriageAssessment,
  User,
} from "./types"
import {
  MOCK_ADHERENCE,
  MOCK_APPOINTMENTS,
  MOCK_AUDIT,
  MOCK_CONVERSATIONS,
  MOCK_INVENTORY,
  MOCK_MESSAGES,
  MOCK_PATIENTS,
  MOCK_PRESCRIPTIONS,
  MOCK_RECORDS,
  MOCK_REMINDERS,
  MOCK_TRIAGE,
  MOCK_USERS,
} from "./mock-data"

interface AppState {
  // auth
  currentUser: User | null
  setCurrentUser: (u: User | null) => void
  login: (email: string, role?: Role) => User | null
  logout: () => void

  users: User[]

  // data
  patients: Patient[]
  addPatient: (p: Patient) => void
  updatePatient: (id: string, patch: Partial<Patient>) => void

  triage: TriageAssessment[]
  addTriage: (t: TriageAssessment) => void

  prescriptions: Prescription[]
  addPrescription: (r: Prescription) => void
  updatePrescription: (id: string, patch: Partial<Prescription>) => void

  adherence: AdherenceLog[]
  toggleAdherence: (id: string) => void

  reminders: MedicationReminder[]
  toggleReminder: (id: string) => void

  appointments: Appointment[]
  addAppointment: (a: Appointment) => void
  updateAppointment: (id: string, patch: Partial<Appointment>) => void

  records: MedicalRecord[]
  addRecord: (r: MedicalRecord) => void

  conversations: Conversation[]
  messages: ChatMessage[]
  sendMessage: (conversationId: string, text: string) => void

  inventory: InventoryItem[]
  adjustStock: (id: string, delta: number) => void

  audit: AuditLog[]
  logAudit: (entry: Omit<AuditLog, "id" | "timestamp">) => void
}

const AppCtx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUserState] = useState<User | null>(null)
  const [users] = useState<User[]>(MOCK_USERS)
  const [patients, setPatients] = useState<Patient[]>(MOCK_PATIENTS)
  const [triage, setTriage] = useState<TriageAssessment[]>(MOCK_TRIAGE)
  const [prescriptions, setPrescriptions] = useState<Prescription[]>(MOCK_PRESCRIPTIONS)
  const [adherence, setAdherence] = useState<AdherenceLog[]>(MOCK_ADHERENCE)
  const [reminders, setReminders] = useState<MedicationReminder[]>(MOCK_REMINDERS)
  const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS)
  const [records, setRecords] = useState<MedicalRecord[]>(MOCK_RECORDS)
  const [conversations] = useState<Conversation[]>(MOCK_CONVERSATIONS)
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_MESSAGES)
  const [inventory, setInventory] = useState<InventoryItem[]>(MOCK_INVENTORY)
  const [audit, setAudit] = useState<AuditLog[]>(MOCK_AUDIT)

  // persist session
  useEffect(() => {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem("medlink:user") : null
    if (raw) {
      try {
        setCurrentUserState(JSON.parse(raw))
      } catch {}
    }
  }, [])

  const setCurrentUser = (u: User | null) => {
    setCurrentUserState(u)
    if (typeof window !== "undefined") {
      if (u) window.localStorage.setItem("medlink:user", JSON.stringify(u))
      else window.localStorage.removeItem("medlink:user")
    }
  }

  const logAudit: AppState["logAudit"] = (entry) => {
    setAudit((prev) => [
      { id: `a-${Date.now()}`, timestamp: new Date().toISOString(), ...entry },
      ...prev,
    ])
  }

  const login: AppState["login"] = (email, role) => {
    let match = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (!match && role) match = users.find((u) => u.role === role)
    if (match) {
      setCurrentUser(match)
      logAudit({ actorId: match.id, actorRole: match.role, action: "LOGIN", severity: "info" })
    }
    return match || null
  }

  const logout = () => {
    if (currentUser) {
      logAudit({ actorId: currentUser.id, actorRole: currentUser.role, action: "LOGOUT", severity: "info" })
    }
    setCurrentUser(null)
  }

  const value = useMemo<AppState>(
    () => ({
      currentUser,
      setCurrentUser,
      login,
      logout,
      users,
      patients,
      addPatient: (p) => {
        setPatients((prev) => [p, ...prev])
        logAudit({ actorId: currentUser?.id || "unknown", actorRole: currentUser?.role || "admin", action: "PATIENT_REGISTERED", target: p.id, severity: "info" })
      },
      updatePatient: (id, patch) => setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p))),
      triage,
      addTriage: (t) => {
        setTriage((prev) => [t, ...prev.filter((x) => x.patientId !== t.patientId)])
        setPatients((prev) => prev.map((p) => (p.id === t.patientId ? { ...p, currentSats: t.level, status: "waiting" } : p)))
        logAudit({ actorId: currentUser?.id || "unknown", actorRole: currentUser?.role || "nurse", action: "TRIAGE_ASSESSMENT", target: t.patientId, severity: t.level === "red" ? "critical" : "info", details: `SATS ${t.level.toUpperCase()} (TEWS ${t.tews})` })
      },
      prescriptions,
      addPrescription: (r) => {
        setPrescriptions((prev) => [r, ...prev])
        logAudit({ actorId: currentUser?.id || "unknown", actorRole: currentUser?.role || "doctor", action: "PRESCRIPTION_CREATED", target: r.id, severity: "info" })
      },
      updatePrescription: (id, patch) => setPrescriptions((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r))),
      adherence,
      toggleAdherence: (id) =>
        setAdherence((prev) =>
          prev.map((a) =>
            a.id === id
              ? { ...a, taken: !a.taken, takenAt: !a.taken ? new Date().toISOString() : undefined }
              : a,
          ),
        ),
      reminders,
      toggleReminder: (id) => setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))),
      appointments,
      addAppointment: (a) => setAppointments((prev) => [a, ...prev]),
      updateAppointment: (id, patch) => setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a))),
      records,
      addRecord: (r) => setRecords((prev) => [r, ...prev]),
      conversations,
      messages,
      sendMessage: (conversationId, text) => {
        if (!currentUser) return
        const msg: ChatMessage = {
          id: `m-${Date.now()}`,
          conversationId,
          senderId: currentUser.id,
          text,
          timestamp: new Date().toISOString(),
          read: false,
        }
        setMessages((prev) => [...prev, msg])
      },
      inventory,
      adjustStock: (id, delta) =>
        setInventory((prev) => prev.map((i) => (i.id === id ? { ...i, stock: Math.max(0, i.stock + delta) } : i))),
      audit,
      logAudit,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser, users, patients, triage, prescriptions, adherence, reminders, appointments, records, conversations, messages, inventory, audit],
  )

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}

export function useAuth() {
  const { currentUser, login, logout, setCurrentUser } = useApp()
  return { user: currentUser, login, logout, setCurrentUser }
}
