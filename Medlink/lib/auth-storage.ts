import type { User } from "./types"

const AUTH_KEY = "medlink:auth"

export type StoredAuth = {
  accessToken: string
  refreshToken: string
  user: User
}

export function readStoredAuth(): StoredAuth | null {
  if (typeof window === "undefined") return null
  const raw = window.localStorage.getItem(AUTH_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as StoredAuth
  } catch {
    return null
  }
}

export function writeStoredAuth(auth: StoredAuth) {
  if (typeof window === "undefined") return
  window.localStorage.setItem(AUTH_KEY, JSON.stringify(auth))
}

export function clearStoredAuth() {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(AUTH_KEY)
  window.dispatchEvent(new Event("medlink:auth:cleared"))
}

export function getAccessTokenFromStorage(): string | null {
  return readStoredAuth()?.accessToken ?? null
}

export function getRefreshTokenFromStorage(): string | null {
  return readStoredAuth()?.refreshToken ?? null
}

export function setAccessTokenInStorage(accessToken: string) {
  const auth = readStoredAuth()
  if (!auth) return
  writeStoredAuth({ ...auth, accessToken })
}


