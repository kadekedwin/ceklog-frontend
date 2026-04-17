import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { companyApi } from '../services/api'

function pathForRole(role) {
  return role === 'admin' ? '/admin/dashboard' : '/absen'
}

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream">
      <Loader2
        className="h-8 w-8 animate-spin text-brand-500"
        strokeWidth={2.5}
      />
    </div>
  )
}

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data)) return data.data
  if (Array.isArray(data.companies)) return data.companies
  if (Array.isArray(data.data?.companies)) return data.data.companies
  return []
}

function asActive(item, userId) {
  const company = item.company ?? item
  const role =
    item.role ?? item.pivot?.role ?? item.member?.role ?? 'employee'
  const member = item.member ?? {
    id: item.member_id ?? item.pivot?.id ?? null,
    user_id: userId ?? null,
    company_id: company.id,
    role,
    is_active: item.is_active ?? item.pivot?.is_active ?? true,
  }
  return { company, member }
}

export function AuthRedirect({ unauthenticatedTo = '/login' } = {}) {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const activeMember = useAuthStore((s) => s.activeMember)
  const setActiveCompany = useAuthStore((s) => s.setActiveCompany)

  console.log(token)
  console.log(user)
  console.log(activeCompany)
  console.log(activeMember)

  if (!token) return <Navigate to={unauthenticatedTo} replace />

  if (activeCompany && activeMember) {
    return <Navigate to={pathForRole(activeMember.role)} replace />
  }

  return (
    <CompanyResolver userId={user?.id} setActiveCompany={setActiveCompany} />
  )
}

function CompanyResolver({ userId, setActiveCompany }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['my-companies'],
    queryFn: () => companyApi.list(),
    retry: false,
    staleTime: 30_000,
  })

  const list = extractList(data)

  useEffect(() => {
    if (!data || list.length === 0) return
    const { company, member } = asActive(list[0], userId)
    setActiveCompany(company, member)
  }, [data, list, userId, setActiveCompany])

  if (isLoading) return <FullScreenLoader />
  if (isError || list.length === 0)
    return <Navigate to="/company/create" replace />
  return <FullScreenLoader />
}
