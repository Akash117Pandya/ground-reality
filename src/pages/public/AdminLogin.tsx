import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, Lock, Radar, ShieldCheck } from 'lucide-react'
import { APP_SUBTITLE } from '@/constants/navigation'
import { useAuth } from '@/auth/AuthContext'

export default function AdminLogin() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    document.title = 'Admin Dashboard | Ground Reality'
  }, [])

  if (isAuthenticated) return <Navigate to="/admin/command-center" replace />

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    if (!username.trim() || !password) {
      setError('Enter both the username and the password.')
      return
    }
    setSubmitting(true)
    const result = login(username, password)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.error ?? 'Sign in failed.')
      return
    }
    navigate('/admin/command-center', { replace: true, state: { signedIn: true } })
  }

  return (
    <div className="min-h-screen bg-navy">
      <div className="mx-auto flex min-h-screen max-w-5xl items-center px-4 py-10 sm:px-6">
        <div className="grid w-full overflow-hidden rounded-xl border border-white/10 bg-white shadow-2xl lg:grid-cols-[1fr_1.1fr]">
          <div className="col-span-full h-1.5 bg-gradient-to-r from-[#FF9933] via-white to-[#138808]" />
          <div className="hidden flex-col justify-between bg-navy p-8 text-white lg:flex">
            <div>
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#142238] ring-1 ring-inset ring-white/15">
                <Radar size={24} color="#0F766E" aria-hidden />
              </span>
              <p className="mt-4 text-lg font-semibold">Ground Reality</p>
              <p className="mt-1 text-2xs uppercase tracking-[0.12em] text-[#C8D3E2]">
                {APP_SUBTITLE}
              </p>
              <p className="mt-6 max-w-xs text-sm leading-6 text-[#C8D3E2]">
                Analytical dashboard for public issues, geographic trends, news and citizen concerns.
              </p>
            </div>
            <div className="space-y-2 text-2xs text-[#C8D3E2]">
              <p className="flex items-start gap-2">
                <ShieldCheck size={13} className="mt-0.5 shrink-0 text-accent" />
                Administrator access is separate from the public citizen portal.
              </p>
              <p className="flex items-start gap-2">
                <Lock size={13} className="mt-0.5 shrink-0 text-accent" />
                Demonstration credentials only. This is not production authentication.
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-9">
            <div className="lg:hidden">
              <p className="text-sm font-semibold text-ink">Ground Reality</p>
              <p className="text-2xs uppercase tracking-[0.1em] text-ink-faint">{APP_SUBTITLE}</p>
            </div>
            <h1 className="mt-4 text-2xl font-semibold text-ink lg:mt-0">Administrator Access</h1>
            <p className="mt-1.5 text-sm leading-6 text-ink-muted">
              Sign in to access the Ground Reality Intelligence Platform.
            </p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="username" className="mb-1 block text-xs font-medium text-ink">
                  Username
                </label>
                <input
                  id="username"
                  autoComplete="username"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value)
                    setError('')
                  }}
                  className="h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
                />
              </div>
              <div>
                <label htmlFor="password" className="mb-1 block text-xs font-medium text-ink">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setError('')
                    }}
                    className="h-10 w-full rounded-md border border-line bg-white px-3 pr-10 text-sm text-ink outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-ink-faint hover:bg-[#F1F5F9] hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error ? (
                <p role="alert" className="rounded-md border border-danger/30 bg-danger-soft p-3 text-xs text-danger">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-accent text-sm font-semibold text-white transition-colors hover:bg-accent-dark disabled:opacity-60"
              >
                <Lock size={14} /> Sign In
              </button>
            </form>

            <div className="mt-4 rounded-md border border-line bg-[#FBFCFE] p-3 text-2xs text-ink-muted">
              <p>
                Demonstration environment: this check runs in the browser only. No password is written to storage, and
                no server session exists yet.
              </p>
            </div>

            <Link
              to="/"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent-dark"
            >
              <ArrowLeft size={13} /> Back to Citizen Portal
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
