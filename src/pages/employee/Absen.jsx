import { Fingerprint } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'

export default function Absen() {
  const user = useAuthStore((s) => s.user)
  const activeCompany = useAuthStore((s) => s.activeCompany)

  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-10 text-center shadow-[0_4px_32px_-8px_rgba(11,11,20,0.08)]">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
          <Fingerprint
            className="h-6 w-6 text-brand-500"
            strokeWidth={2.5}
          />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Absen
        </h1>
        <p className="mt-2 text-sm font-medium text-ink/60">
          {activeCompany?.name ? `${activeCompany.name} · ` : ''}
          {user?.name}
        </p>
        <p className="mt-6 text-sm font-medium text-ink/60">
          Halaman ini sedang dalam pengembangan.
        </p>
      </div>
    </div>
  )
}
