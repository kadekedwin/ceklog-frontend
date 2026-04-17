import { NavLink, Outlet, useNavigate, useParams, Navigate } from 'react-router-dom'
import { Fingerprint, History, FileText, LogOut, Clock, Home } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { authApi } from '../../services/api'

export default function EmployeeLayout() {
  const { companyId } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const activeMember = useAuthStore((s) => s.activeMember)
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const logout = useAuthStore((s) => s.logout)

  if (activeMember?.role === 'admin') {
    return <Navigate to={`/${companyId}/dashboard`} replace />
  }

  const NAV = [
    { to: `/${companyId}/absen`, label: 'Absen', icon: Fingerprint },
    { to: `/${companyId}/riwayat`, label: 'Riwayat', icon: History },
    { to: `/${companyId}/izin`, label: 'Izin', icon: FileText },
  ]

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch {
      void 0
    }
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-black/5 bg-white/80 px-6 backdrop-blur">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 rounded-xl pr-3 text-ink/60 transition-colors hover:text-ink"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-500">
            <Clock className="h-4 w-4 text-white" strokeWidth={2.5} />
          </div>
          <span className="hidden text-base font-extrabold tracking-tight text-ink sm:inline">
            Ceklog
          </span>
        </button>

        <div className="hidden h-6 w-px bg-black/10 sm:block" />

        <span className="hidden text-sm font-semibold text-ink/50 sm:inline">
          {activeCompany?.name}
        </span>

        <nav className="ml-auto flex items-center gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-2xl px-3 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-ink/60 hover:bg-cream hover:text-ink'
                }`
              }
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="hidden h-6 w-px bg-black/10 sm:block" />

        <div className="hidden items-center gap-3 sm:flex">
          <div className="text-right">
            <p className="text-sm font-bold text-ink">{user?.name}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-cream hover:text-ink"
        >
          <LogOut className="h-5 w-5" strokeWidth={2} />
        </button>
      </header>

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}
