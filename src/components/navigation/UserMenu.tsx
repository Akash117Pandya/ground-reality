import { CircleHelp, LogOut, Settings2, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'

export function UserMenu({
  onClose,
  onShowHelp,
}: {
  onClose: () => void
  onShowHelp: () => void
}) {
  const navigate = useNavigate()
  const { logout, session, expiresAt } = useAuth()

  const go = (path: string) => {
    navigate(path)
    onClose()
  }

  const signOut = () => {
    logout()
    onClose()
    navigate('/', { replace: true })
  }

  return (
    <div className="w-[288px] animate-pop-in overflow-hidden rounded-lg border border-line bg-white shadow-drawer">
      <div className="flex items-center gap-2.5 px-3 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white">
          IA
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">Intelligence Analyst</span>
          <span className="block truncate text-2xs text-ink-muted">
            Platform Administrator{session ? ` · user ${session.user}` : ''}
          </span>
        </span>
      </div>
      <div className="h-px bg-line" />
      <ul className="p-1.5">
        <li>
          <button
            type="button"
            onClick={() => go('/admin/settings')}
            className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-sm text-ink transition-colors hover:bg-[#F4F7FA]"
          >
            <UserRound size={15} className="text-ink-muted" /> My Profile
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => go('/admin/settings')}
            className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-sm text-ink transition-colors hover:bg-[#F4F7FA]"
          >
            <Settings2 size={15} className="text-ink-muted" /> Preferences
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => onShowHelp()}
            className="flex w-full items-center gap-2 rounded px-2.5 py-2 text-sm text-ink transition-colors hover:bg-[#F4F7FA]"
          >
            <CircleHelp size={15} className="text-ink-muted" /> Help &amp; Support
          </button>
        </li>
      </ul>
      <div className="h-px bg-line" />
      <div className="space-y-2 p-2.5">
        <p className="px-1 text-2xs text-ink-faint">
          Demonstration session{expiresAt ? ` · ends ${new Date(expiresAt).toLocaleTimeString()}` : ''}
        </p>
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center gap-2 rounded px-2 py-2 text-sm text-[#B23C39] transition-colors hover:bg-[#FEE2E2]"
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </div>
  )
}
