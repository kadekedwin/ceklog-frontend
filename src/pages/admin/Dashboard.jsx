import { useNavigate } from 'react-router-dom'
import { LayoutDashboard, LogOut } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { useAuthStore } from '../../stores/authStore'
import { authApi } from '../../services/api'

export default function Dashboard() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const logout = useAuthStore((s) => s.logout)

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
    <main className="flex min-h-screen items-center justify-center bg-cream p-6">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-10 text-center shadow-[0_4px_32px_-8px_rgba(11,11,20,0.08)]">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
          <LayoutDashboard
            className="h-6 w-6 text-brand-500"
            strokeWidth={2.5}
          />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Admin Dashboard
        </h1>
        <p className="mt-2 text-sm font-medium text-ink/60">
          {activeCompany?.name
            ? `${activeCompany.name} · `
            : ''}
          {user?.name}
        </p>
        <p className="mt-6 text-sm font-medium text-ink/60">
          Halaman ini sedang dalam pengembangan.
        </p>
        <Button
          variant="secondary"
          size="md"
          className="mt-8"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </Button>
      </div>
    </main>
  )
}
