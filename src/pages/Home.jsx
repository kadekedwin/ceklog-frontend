import { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Building2,
  Plus,
  Clock,
  LogOut,
  Loader2,
  Users,
  UserPlus,
} from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { companyApi, authApi } from '../services/api'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data)) return data.data
  if (Array.isArray(data.companies)) return data.companies
  if (Array.isArray(data.data?.companies)) return data.data.companies
  return []
}

export default function Home() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const [joinCode, setJoinCode] = useState('')
  const [joinError, setJoinError] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['my-companies'],
    queryFn: () => companyApi.list(),
    staleTime: 60_000,
    enabled: !!token,
  })

  const joinMutation = useMutation({
    mutationFn: (code) => companyApi.join(code),
    onSuccess: () => {
      setJoinCode('')
      setJoinError('')
      queryClient.invalidateQueries({ queryKey: ['my-companies'] })
    },
    onError: (err) => {
      setJoinError(
        err?.response?.data?.message || 'Gagal bergabung. Periksa kode undangan.'
      )
    },
  })

  if (!token) return <Navigate to="/login" replace />

  const list = extractList(data)

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch {
      void 0
    }
    logout()
    navigate('/login', { replace: true })
  }

  const handleCompanyClick = (item) => {
    const company = item.company ?? item
    const role =
      item.role ?? item.pivot?.role ?? item.member?.role ?? 'employee'
    navigate(`/${company.id}/${role === 'admin' ? 'dashboard' : 'absen'}`)
  }

  const handleJoin = (e) => {
    e.preventDefault()
    if (!joinCode.trim()) return
    setJoinError('')
    joinMutation.mutate(joinCode.trim())
  }

  return (
    <main className="min-h-screen bg-cream">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6 lg:px-10">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500">
            <Clock className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-ink">
            Ceklog
          </span>
        </div>
        <div className="flex items-center gap-3">
          {user?.name && (
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-ink">{user.name}</p>
              <p className="text-xs font-medium text-ink/40">{user.email}</p>
            </div>
          )}
          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Keluar
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-6 pb-20 lg:px-10">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink lg:text-4xl">
              Perusahaan Anda
            </h1>
            <p className="mt-2 text-sm font-medium text-ink/50">
              Pilih perusahaan untuk melanjutkan
            </p>
          </div>
          <Link to="/company/create">
            <Button size="md">
              <Plus className="h-4 w-4" />
              Buat Baru
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <Loader2
              className="h-8 w-8 animate-spin text-brand-500"
              strokeWidth={2.5}
            />
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-[2rem] bg-white p-12 text-center shadow-[0_4px_32px_-8px_rgba(11,11,20,0.08)]">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
              <Building2
                className="h-6 w-6 text-brand-500"
                strokeWidth={2.5}
              />
            </div>
            <h2 className="text-xl font-extrabold text-ink">
              Belum ada perusahaan
            </h2>
            <p className="mt-2 text-sm font-medium text-ink/50">
              Buat perusahaan baru atau bergabung dengan kode undangan.
            </p>
            <Link to="/company/create">
              <Button size="lg" className="mt-6">
                <Plus className="h-4 w-4" />
                Buat Perusahaan
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((item) => {
              const company = item.company ?? item
              const role =
                item.role ??
                item.pivot?.role ??
                item.member?.role ??
                'employee'
              return (
                <button
                  key={company.id}
                  onClick={() => handleCompanyClick(item)}
                  className="group rounded-[2rem] bg-white p-6 text-left shadow-[0_4px_32px_-8px_rgba(11,11,20,0.08)] transition-all hover:shadow-[0_8px_40px_-8px_rgba(11,11,20,0.15)]"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 transition-colors group-hover:bg-brand-100">
                    <Building2
                      className="h-6 w-6 text-brand-500"
                      strokeWidth={2}
                    />
                  </div>
                  <h3 className="text-lg font-extrabold text-ink">
                    {company.name}
                  </h3>
                  {company.address && (
                    <p className="mt-1 line-clamp-2 text-sm font-medium text-ink/50">
                      {company.address}
                    </p>
                  )}
                  <div className="mt-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        role === 'admin'
                          ? 'bg-brand-50 text-brand-600'
                          : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      <Users className="h-3 w-3" />
                      {role === 'admin' ? 'Admin' : 'Karyawan'}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}

        <div className="mt-10 rounded-[2rem] bg-white p-6 shadow-[0_4px_32px_-8px_rgba(11,11,20,0.08)] sm:p-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50">
              <UserPlus className="h-5 w-5 text-brand-500" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-ink">
                Gabung Perusahaan
              </h2>
              <p className="text-sm font-medium text-ink/50">
                Masukkan kode undangan dari admin perusahaan
              </p>
            </div>
          </div>
          <form onSubmit={handleJoin} className="flex gap-3">
            <Input
              placeholder="Kode undangan"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" size="md" loading={joinMutation.isPending}>
              Gabung
            </Button>
          </form>
          {joinError && (
            <p className="mt-3 text-sm font-medium text-red-600">{joinError}</p>
          )}
        </div>
      </div>
    </main>
  )
}
