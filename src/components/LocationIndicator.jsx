import { Loader2, MapPin, MapPinOff } from 'lucide-react'
import { Badge } from './ui/Badge'
import { formatJarak } from '../utils/format'

export function LocationIndicator({ status, jarak, dalamRadius }) {
  if (status === 'loading' || status === 'idle') {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <div className="absolute h-full w-full rounded-full border-2 border-dashed border-ink/10 animate-pulse" />
          <Loader2 className="h-8 w-8 animate-spin text-brand-500" strokeWidth={2} />
        </div>
        <Badge variant="gray">Mencari lokasi…</Badge>
      </div>
    )
  }

  if (status === 'denied' || status === 'error') {
    return (
      <div className="flex flex-col items-center gap-3">
        <div className="relative flex h-40 w-40 items-center justify-center">
          <div className="absolute h-full w-full rounded-full border-2 border-red-200 bg-red-50/50" />
          <MapPinOff className="h-8 w-8 text-red-400" strokeWidth={2} />
        </div>
        <Badge variant="red">GPS Tidak Aktif</Badge>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex h-40 w-40 items-center justify-center">
        <div
          className={`absolute h-full w-full rounded-full border-2 ${
            dalamRadius
              ? 'border-emerald-300 bg-emerald-50/50'
              : 'border-red-300 bg-red-50/50'
          }`}
        />
        <svg viewBox="0 0 100 100" className="absolute h-full w-full">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={dalamRadius ? '#10b981' : '#ef4444'}
            strokeWidth="1"
            strokeDasharray="4 3"
            opacity="0.4"
          />
        </svg>
        <div
          className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${
            dalamRadius ? 'bg-brand-500' : 'bg-red-500'
          }`}
        >
          <MapPin className="h-4 w-4 text-white" strokeWidth={2.5} />
        </div>
      </div>
      {dalamRadius ? (
        <Badge variant="green">Lokasi Terdeteksi · {formatJarak(jarak)}</Badge>
      ) : (
        <Badge variant="red">Di Luar Jangkauan · {formatJarak(jarak)}</Badge>
      )}
    </div>
  )
}
