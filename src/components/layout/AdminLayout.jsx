import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CalendarClock,
  ClipboardList,
  FileText,
  BarChart3,
  LogOut,
  Clock,
  Menu,
  X,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { authApi } from '../../services/api'
import { CompanySelector } from '../CompanySelector'

const NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/members', label: 'Anggota', icon: Users },
  { to: '/admin/schedules', label: 'Jadwal', icon: CalendarClock },
  { to: '/admin/attendance', label: 'Absensi', icon: ClipboardList },
  { to: '/admin/leaves', label: 'Izin', icon: FileText },
  { to: '/admin/reports', label: 'Laporan', icon: BarChart3 },
]

export default function AdminLayout() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const [sidebarOpen, setSidebarOpen] = useState(false)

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
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-black/5 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500">
            <Clock className="h-4 w-4 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-ink">
            Ceklog
          </span>
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto rounded-xl p-1.5 text-ink/40 hover:bg-cream lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV.map(({ to, label, icon: Icon }) => (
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
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold text-ink/60 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-5 w-5" strokeWidth={2} />
            Keluar
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-black/5 bg-white/80 px-6 backdrop-blur">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl p-1.5 text-ink/60 hover:bg-cream lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <CompanySelector />
          <div className="flex-1" />
          <div className="hidden text-right sm:block">
            <p className="text-sm font-bold text-ink">{user?.name}</p>
            <p className="text-xs font-medium text-ink/40">Admin</p>
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
