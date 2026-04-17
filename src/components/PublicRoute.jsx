import { useAuthStore } from '../stores/authStore'
import { AuthRedirect } from './AuthRedirect'

export function PublicRoute({ children }) {
  const token = useAuthStore((s) => s.token)
  if (token) return <AuthRedirect />
  return children
}
