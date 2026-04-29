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
import { apiRequest } from "./api-client"
import { clearStoredAuth, readStoredAuth, writeStoredAuth } from "./auth-storage"

interface AppState {
  // auth
  currentUser: User | null
  setCurrentUser: (u: User | null) => void
  authHydrated: boolean
  login: (email: string, password: string) => Promise<User | null>
  registerClinic: (payload: RegisterClinicPayload) => Promise<User | null>
  logout: () => Promise<void>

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

type RegisterClinicPayload = {
  name: string
  type: string
  address?: string
  province?: string
  phone?: string
  email: string
  hpcsaNumber?: string
  popiaAccepted: boolean
  adminFirstName: string
  adminLastName: string
  adminEmail: string
  adminPassword: string
  adminPhone?: string
}

type AuthResponse = {
  token: string
  refreshToken: string
  user: {
    id: number
    name: string
    email: string
    role: string
    patientId?: number | null
    doctorId?: number | null
    isActive: boolean
    lastSignedIn?: string | null
    createdAt: string
  }
}

function normalizeRole(role: string): Role {
  const r = role.trim().toLowerCase()
  if (r === "admin") return "admin"
  if (r === "doctor") return "doctor"
  if (r === "nurse") return "nurse"
  if (r === "receptionist") return "receptionist"
  if (r === "patient") return "patient"
  // Fallback: keep runtime safe even if backend introduces new roles
  throw new Error(`Unsupported role from API: ${role}`)
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [authHydrated, setAuthHydrated] = useState(false)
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

  // Restore persisted auth session (user + tokens) from localStorage.
  useEffect(() => {
    const stored = readStoredAuth()
    if (stored?.user) setCurrentUserState(stored.user)

    // Backward compatibility: older demo builds stored only user under `medlink:user`.
    if (!stored?.user && typeof window !== "undefined") {
      const legacy = window.localStorage.getItem("medlink:user")
      if (legacy) {
        try {
          setCurrentUserState(JSON.parse(legacy) as User)
        } catch {}
      }
    }

    setAuthHydrated(true)
  }, [])

  // If the API layer clears auth (e.g., refresh token rejected), sync the UI immediately.
  useEffect(() => {
    if (typeof window === "undefined") return
    const onCleared = () => setCurrentUserState(null)
    window.addEventListener("medlink:auth:cleared", onCleared)
    return () => window.removeEventListener("medlink:auth:cleared", onCleared)
  }, [])

  const setCurrentUser = (u: User | null) => {
    setCurrentUserState(u)
    if (typeof window !== "undefined") {
      if (!u) {
        clearStoredAuth()
        return
      }

      const auth = readStoredAuth()
      if (auth?.accessToken && auth?.refreshToken) {
        writeStoredAuth({ ...auth, user: u })
      }
    }
  }

  const logAudit: AppState["logAudit"] = (entry) => {
    setAudit((prev: AuditLog[]) => [
      { id: `a-${Date.now()}`, timestamp: new Date().toISOString(), ...entry },
      ...prev,
    ])
  }

  const login: AppState["login"] = async (email, password) => {
    // Avoid persisting partial auth state on failures.
    const res = await apiRequest<AuthResponse>("/api/auth/login", {
      method: "POST",
      retryOn401: false,
      body: { email, password },
    })

    const u: User = {
      id: String(res.user.id),
      name: res.user.name,
      email: res.user.email,
      role: normalizeRole(res.user.role),
    }
    if (res.user.patientId != null) u.patientId = String(res.user.patientId)

    writeStoredAuth({ accessToken: res.token, refreshToken: res.refreshToken, user: u })
    setCurrentUserState(u)
    logAudit({ actorId: u.id, actorRole: u.role, action: "LOGIN", severity: "info" })
    return u
  }

  const registerClinic: AppState["registerClinic"] = async (payload) => {
    const res = await apiRequest<AuthResponse & { clinic?: unknown }>("/api/auth/register/clinic", {
      method: "POST",
      retryOn401: false,
      body: payload,
    })

    // Backend returns `{ user, token, refreshToken }` plus an optional `clinic` object.
    const u: User = {
      id: String(res.user.id),
      name: res.user.name,
      email: res.user.email,
      role: normalizeRole(res.user.role),
    }
    if (res.user.patientId != null) u.patientId = String(res.user.patientId)

    writeStoredAuth({ accessToken: res.token, refreshToken: res.refreshToken, user: u })
    setCurrentUserState(u)
    logAudit({ actorId: u.id, actorRole: u.role, action: "REGISTER_CLINIC", severity: "info" })
    return u
  }

  const logout: AppState["logout"] = async () => {
    if (currentUser) {
      logAudit({ actorId: currentUser.id, actorRole: currentUser.role, action: "LOGOUT", severity: "info" })
    }

    // Best-effort revoke on backend; even if it fails, we still clear local session.
    try {
      await apiRequest("/api/auth/logout", { method: "POST", retryOn401: false })
    } catch {}

    setCurrentUser(null)
    clearStoredAuth()
  }

  const value = useMemo<AppState>(
    () => ({
      currentUser,
      setCurrentUser,
      authHydrated,
      login,
      registerClinic,
      logout,
      users,
      patients,
      addPatient: (p: Patient) => {
        setPatients((prev: Patient[]) => [p, ...prev])
        logAudit({ actorId: currentUser?.id || "unknown", actorRole: currentUser?.role || "admin", action: "PATIENT_REGISTERED", target: p.id, severity: "info" })
      },
      updatePatient: (id: string, patch: Partial<Patient>) =>
        setPatients((prev: Patient[]) => prev.map((p: Patient) => (p.id === id ? { ...p, ...patch } : p))),
      triage,
      addTriage: (t: TriageAssessment) => {
        setTriage((prev: TriageAssessment[]) => [t, ...prev.filter((x: TriageAssessment) => x.patientId !== t.patientId)])
        setPatients((prev: Patient[]) => prev.map((p: Patient) => (p.id === t.patientId ? { ...p, currentSats: t.level, status: "waiting" } : p)))
        logAudit({ actorId: currentUser?.id || "unknown", actorRole: currentUser?.role || "nurse", action: "TRIAGE_ASSESSMENT", target: t.patientId, severity: t.level === "red" ? "critical" : "info", details: `SATS ${t.level.toUpperCase()} (TEWS ${t.tews})` })
      },
      prescriptions,
      addPrescription: (r: Prescription) => {
        setPrescriptions((prev: Prescription[]) => [r, ...prev])
        logAudit({ actorId: currentUser?.id || "unknown", actorRole: currentUser?.role || "doctor", action: "PRESCRIPTION_CREATED", target: r.id, severity: "info" })
      },
      updatePrescription: (id: string, patch: Partial<Prescription>) =>
        setPrescriptions((prev: Prescription[]) => prev.map((r: Prescription) => (r.id === id ? { ...r, ...patch } : r))),
      adherence,
      toggleAdherence: (id: string) =>
        setAdherence((prev: AdherenceLog[]) =>
          prev.map((a: AdherenceLog) =>
            a.id === id
              ? { ...a, taken: !a.taken, takenAt: !a.taken ? new Date().toISOString() : undefined }
              : a,
          ),
        ),
      reminders,
      toggleReminder: (id: string) =>
        setReminders((prev: MedicationReminder[]) => prev.map((r: MedicationReminder) => (r.id === id ? { ...r, enabled: !r.enabled } : r))),
      appointments,
      addAppointment: (a: Appointment) => setAppointments((prev: Appointment[]) => [a, ...prev]),
      updateAppointment: (id: string, patch: Partial<Appointment>) =>
        setAppointments((prev: Appointment[]) => prev.map((a: Appointment) => (a.id === id ? { ...a, ...patch } : a))),
      records,
      addRecord: (r: MedicalRecord) => setRecords((prev: MedicalRecord[]) => [r, ...prev]),
      conversations,
      messages,
      sendMessage: (conversationId: string, text: string) => {
        if (!currentUser) return
        const msg: ChatMessage = {
          id: `m-${Date.now()}`,
          conversationId,
          senderId: currentUser.id,
          text,
          timestamp: new Date().toISOString(),
          read: false,
        }
        setMessages((prev: ChatMessage[]) => [...prev, msg])
      },
      inventory,
      adjustStock: (id: string, delta: number) =>
        setInventory((prev: InventoryItem[]) =>
          prev.map((i: InventoryItem) => (i.id === id ? { ...i, stock: Math.max(0, i.stock + delta) } : i)),
        ),
      audit,
      logAudit,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      currentUser,
      users,
      authHydrated,
      patients,
      triage,
      prescriptions,
      adherence,
      reminders,
      appointments,
      records,
      conversations,
      messages,
      inventory,
      audit,
    ],
  )

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error("useApp must be used within AppProvider")
  return ctx
}

export function useAuth() {
  const { currentUser, login, logout, setCurrentUser, authHydrated } = useApp()
  return { user: currentUser, login, logout, setCurrentUser, authHydrated }
}

