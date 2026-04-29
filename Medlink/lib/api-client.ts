import { clearStoredAuth, getAccessTokenFromStorage, getRefreshTokenFromStorage, setAccessTokenInStorage } from "./auth-storage"

const DEFAULT_API_BASE_URL = "https://medlink-webapi-5.onrender.com"

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE_URL
}

function toUrl(path: string): string {
  return `${getApiBaseUrl()}${path}`
}

export class ApiError extends Error {
  status: number
  code?: string
  details?: string

  constructor(opts: { status: number; message: string; code?: string; details?: string }) {
    super(opts.message)
    this.status = opts.status
    this.code = opts.code
    this.details = opts.details
  }
}

type BackendErrorShape = {
  error?: {
    code?: string
    message?: string
    details?: string
  }
}

async function parseApiError(res: Response): Promise<ApiError> {
  let body: BackendErrorShape | null = null
  try {
    body = (await res.json()) as BackendErrorShape
  } catch {
    body = null
  }

  const message =
    body?.error?.message ??
    (res.statusText || "Request failed")

  return new ApiError({
    status: res.status,
    message,
    code: body?.error?.code,
    details: body?.error?.details,
  })
}

async function refreshAccessToken(refreshToken: string): Promise<string> {
  const res = await fetch(toUrl("/api/auth/refresh"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refreshToken }),
  })

  if (!res.ok) {
    const err = await parseApiError(res)
    throw err
  }

  const data = (await res.json()) as { token?: string }
  if (!data.token) throw new ApiError({ status: res.status, message: "Refresh did not return a token." })
  return data.token
}

export async function apiRequest<T>(
  path: string,
  opts?: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
    body?: unknown
    headers?: Record<string, string>
    retryOn401?: boolean
  },
): Promise<T> {
  const method = opts?.method ?? "GET"
  const retryOn401 = opts?.retryOn401 ?? true
  const url = toUrl(path)

  const accessToken = getAccessTokenFromStorage()
  const headers: Record<string, string> = {
    ...(opts?.headers ?? {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
  }

  if (opts?.body !== undefined && !headers["Content-Type"]) headers["Content-Type"] = "application/json"

  let res = await fetch(url, {
    method,
    headers,
    body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
  })

  if (res.status === 401 && retryOn401) {
    const refreshToken = getRefreshTokenFromStorage()
    if (refreshToken) {
      try {
        const newToken = await refreshAccessToken(refreshToken)
        setAccessTokenInStorage(newToken)

        res = await fetch(url, {
          method,
          headers: {
            ...headers,
            Authorization: `Bearer ${newToken}`,
          },
          body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
        })
      } catch {
        clearStoredAuth()
      }
    }
  }

  if (!res.ok) {
    throw await parseApiError(res)
  }

  const text = await res.text()
  if (!text) return undefined as unknown as T
  return JSON.parse(text) as T
}