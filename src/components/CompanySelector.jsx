import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ChevronDown, Building2, Check } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { companyApi } from '../services/api'

export function CompanySelector() {
  const navigate = useNavigate()
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const setActiveCompany = useAuthStore((s) => s.setActiveCompany)
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const { data } = useQuery({
    queryKey: ['my-companies'],
    queryFn: () => companyApi.list(),
    staleTime: 60_000,
  })

  const list = (() => {
    if (!data) return []
    if (Array.isArray(data)) return data
    if (Array.isArray(data.data)) return data.data
    if (Array.isArray(data.companies)) return data.companies
    return []
  })()

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  if (list.length <= 1) return null

  const handleSelect = (item) => {
    const company = item.company ?? item
    const role =
      item.role ?? item.pivot?.role ?? item.member?.role ?? 'employee'
    const member = item.member ?? {
      id: item.member_id ?? item.pivot?.id ?? null,
      user_id: null,
      company_id: company.id,
      role,
      is_active: true,
    }
    setActiveCompany(company, member)
    setOpen(false)
    navigate(
      `/${company.id}/${role === 'admin' ? 'dashboard' : 'absen'}`,
      { replace: true }
    )
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-2xl border border-black/5 bg-white px-3 py-2 text-sm font-bold text-ink transition-colors hover:bg-cream"
      >
        <Building2 className="h-4 w-4 text-brand-500" strokeWidth={2.5} />
        <span className="max-w-[140px] truncate">
          {activeCompany?.name || 'Pilih Perusahaan'}
        </span>
        <ChevronDown className="h-4 w-4 text-ink/40" />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-64 rounded-2xl border border-black/5 bg-white p-2 shadow-[0_8px_32px_-8px_rgba(11,11,20,0.12)]">
          {list.map((item) => {
            const company = item.company ?? item
            const isActive = company.id === activeCompany?.id
            return (
              <button
                key={company.id}
                onClick={() => handleSelect(item)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-600'
                    : 'text-ink/80 hover:bg-cream'
                }`}
              >
                <Building2
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-brand-500' : 'text-ink/30'}`}
                  strokeWidth={2.5}
                />
                <span className="flex-1 truncate">{company.name}</span>
                {isActive && (
                  <Check className="h-4 w-4 text-brand-500" strokeWidth={3} />
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
