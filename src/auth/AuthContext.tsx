import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

/**
 * Demonstration-only administrator session.
 *
 * The credential check below is a hard-coded local comparison. It is not real
 * authentication. Nothing sensitive is written to storage: only a role, a
 * username and an expiry time. A production build must replace this provider
 * with server-side sessions, hashed passwords and role-based access control.
 */
const SESSION_KEY = 'cp.adminSession'
const SESSION_MINUTES = 60
const DEMO_USERNAME = '101'
const DEMO_PASSWORD = '101'

export interface AdminSession {
  user: string
  role: 'admin'
  issued_at: number
  expires_at: number
}

function readSession(): AdminSession | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as AdminSession
    if (!session?.expires_at || session.expires_at <= Date.now()) {
      window.sessionStorage.removeItem(SESSION_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export interface LoginResult {
  ok: boolean
  error?: string
}

interface AuthValue {
  session: AdminSession | null
  isAuthenticated: boolean
  expiresAt: number | null
  login: (username: string, password: string) => LoginResult
  logout: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(() => readSession())

  useEffect(() => {
    const timer = window.setInterval(() => setSession(readSession()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const login = useCallback((username: string, password: string): LoginResult => {
    if (username.trim() !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
      return { ok: false, error: 'Incorrect username or password. Check the demonstration credentials.' }
    }
    const issued = Date.now()
    const next: AdminSession = {
      user: DEMO_USERNAME,
      role: 'admin',
      issued_at: issued,
      expires_at: issued + SESSION_MINUTES * 60_000,
    }
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(next))
    } catch {
      // Session storage can be blocked. The in-memory session still works.
    }
    setSession(next)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    try {
      window.sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // Nothing to clear.
    }
    setSession(null)
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      session,
      isAuthenticated: Boolean(session && session.expires_at > Date.now()),
      expiresAt: session?.expires_at ?? null,
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

export const DEMO_SESSION_MINUTES = SESSION_MINUTES
