import { useEffect } from 'react'
import { useParams, Navigate, Outlet } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { companyApi } from '../services/api'

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data)) return data.data
  if (Array.isArray(data.companies)) return data.companies
  if (Array.isArray(data.data?.companies)) return data.data.companies
  return []
}

export default function CompanyGuard() {
  const { companyId } = useParams()
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const setActiveCompany = useAuthStore((s) => s.setActiveCompany)

  const isMatched = String(activeCompany?.id) === String(companyId)

  const { data, isLoading } = useQuery({
    queryKey: ['my-companies'],
    queryFn: () => companyApi.list(),
    staleTime: 60_000,
    enabled: !isMatched,
  })

  useEffect(() => {
    if (isMatched || !data) return
    const list = extractList(data)
    const found = list.find(
      (item) => String((item.company ?? item).id) === String(companyId)
    )
    if (!found) return
    const company = found.company ?? found
    const role =
      found.role ?? found.pivot?.role ?? found.member?.role ?? 'employee'
    const member = found.member ?? {
      id: found.member_id ?? found.pivot?.id ?? null,
      user_id: user?.id ?? null,
      company_id: company.id,
      role,
      is_active: found.is_active ?? found.pivot?.is_active ?? true,
    }
    setActiveCompany(company, member)
  }, [isMatched, data, companyId, user?.id, setActiveCompany])

  if (!token) return <Navigate to="/login" replace />
  if (isMatched) return <Outlet />
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream">
        <Loader2
          className="h-8 w-8 animate-spin text-brand-500"
          strokeWidth={2.5}
        />
      </div>
    )
  }

  const list = extractList(data)
  const exists = list.some(
    (item) => String((item.company ?? item).id) === String(companyId)
  )
  if (!exists) return <Navigate to="/" replace />

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream">
      <Loader2
        className="h-8 w-8 animate-spin text-brand-500"
        strokeWidth={2.5}
      />
    </div>
  )
}
