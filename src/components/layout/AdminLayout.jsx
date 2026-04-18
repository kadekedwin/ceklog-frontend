import { useState } from 'react'
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
  useParams,
  Navigate,
} from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  ClipboardList,
  FileText,
  BarChart3,
  Building2,
  LogOut,
  Clock,
  Menu,
  X,
  Home,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { authApi } from '../../services/api'

const NAV_ITEMS = [
  { path: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: 'members', label: 'Anggota', icon: Users },
  { path: 'schedules', label: 'Jadwal', icon: CalendarClock },
  { path: 'attendance', label: 'Absensi', icon: ClipboardList },
  { path: 'leaves', label: 'Izin', icon: FileText },
  { path: 'reports', label: 'Laporan', icon: BarChart3 },
  { path: 'company', label: 'Perusahaan', icon: Building2 },
]

export default function AdminLayout() {
  const { companyId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const activeMember = useAuthStore((s) => s.activeMember)
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const logout = useAuthStore((s) => s.logout)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (activeMember?.role === 'employee') {
    return <Navigate to={`/${companyId}/absen`} replace />
  }

  const nav = NAV_ITEMS.map((item) => ({
    ...item,
    to: `/${companyId}/${item.path}`,
  }))

  const pageTitle =
    nav.find((n) => location.pathname.startsWith(n.to))?.label ?? ''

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
    <div className="flex min-h-screen bg-cream">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-black/5 bg-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2 px-6 pt-2">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500">
              <Clock className="h-4 w-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-ink">
              Ceklog
            </span>
          </button>
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto rounded-xl p-1.5 text-ink/40 hover:bg-cream lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {activeCompany?.name && (
          <div className="px-6 pb-2">
            <p className="truncate text-xs font-semibold text-ink/40">
              {activeCompany.name}
            </p>
          </div>
        )}

        <nav className="flex-1 space-y-1 px-3 py-4">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-ink/60 hover:bg-cream hover:text-ink'
                }`
              }
            >
              <Icon className="h-5 w-5" strokeWidth={2} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-black/5 p-4">
          <div className="mb-3 px-2">
            <p className="truncate text-sm font-bold text-ink">{user?.name}</p>
            <p className="truncate text-xs font-medium text-ink/40">
              {user?.email}
            </p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-ink/60 transition-colors hover:bg-cream hover:text-ink"
          >
            <Home className="h-5 w-5" strokeWidth={2} />
            Beranda
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-ink/60 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-5 w-5" strokeWidth={2} />
            Keluar
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col lg:ml-[260px]">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-black/5 bg-white/80 px-6 backdrop-blur">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl p-1.5 text-ink/60 hover:bg-cream lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-bold text-ink">{pageTitle}</h1>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
