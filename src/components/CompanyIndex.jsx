import { Navigate, useParams } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'

export default function CompanyIndex() {
  const { companyId } = useParams()
  const role = useAuthStore((s) => s.activeMember?.role)
  return (
    <Navigate
      to={`/${companyId}/${role === 'admin' ? 'dashboard' : 'absen'}`}
      replace
    />
  )
}
