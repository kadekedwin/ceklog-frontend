import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  LogIn,
  LogOut,
  Loader2,
  RefreshCw,
  Clock,
  PartyPopper,
  TreePalm,
  CalendarOff,
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useAuthStore } from '../../stores/authStore'
import { attendanceApi, scheduleApi, leaveApi } from '../../services/api'
import { useGeolocation } from '../../hooks/useGeolocation'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/ui/Badge'
import { formatTanggal, formatJam, formatJamPendek, formatJarak, hariIni } from '../../utils/format'

const companyIcon = new L.DivIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40" fill="none">
    <path d="M16 0C7.164 0 0 7.164 0 16c0 10 14.4 23.1 15 23.7.3.2.7.3 1 .3s.7-.1 1-.3c.6-.6 15-13.7 15-23.7C32 7.164 24.836 0 16 0z" fill="#ef4444"/>
    <circle cx="16" cy="16" r="7" fill="white"/>
  </svg>`,
  className: '',
  iconSize: [32, 40],
  iconAnchor: [16, 40],
})

const userIcon = new L.DivIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" fill="#3b82f6" stroke="white" stroke-width="3"/>
    <circle cx="12" cy="12" r="4" fill="white"/>
  </svg>`,
  className: '',
  iconSize: [24, 24],
  iconAnchor: [12, 12],
})

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data?.data)) return data.data.data
  if (Array.isArray(data.data)) return data.data
  return []
}

function parseWorkDays(val) {
  if (!val) return []
  if (Array.isArray(val)) return val.map(Number)
  return String(val)
    .split(',')
    .map((d) => Number(d.trim()))
    .filter(Boolean)
}

function getTodayDayNumber() {
  const d = new Date()
  const day = d.getDay()
  return day === 0 ? 7 : day
}

export default function Absen() {
  const queryClient = useQueryClient()
  const user = useAuthStore((s) => s.user)
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const activeMember = useAuthStore((s) => s.activeMember)
  const companyId = activeCompany?.id

  const { coords, status, jarak, dalamRadius, refresh } = useGeolocation()

  const { data: historyData, isLoading: historyLoading } = useQuery({
    queryKey: ['attendance-me-recent', companyId],
    queryFn: () => attendanceApi.me(companyId, { limit: 7 }),
    enabled: !!companyId,
  })

  const history = extractList(historyData)
  const today = hariIni()
  const todayRecord = history.find(
    (r) => r.date === today || r.created_at?.startsWith(today)
  )
  const hasCheckedIn = !!(todayRecord?.check_in_time || todayRecord?.check_in)
  const hasCheckedOut = !!(todayRecord?.check_out_time || todayRecord?.check_out)

  const userId = user?.id
  const memberId = activeMember?.id
  const { data: scheduleData } = useQuery({
    queryKey: ['schedules', companyId],
    queryFn: () => scheduleApi.list(companyId),
    enabled: !!companyId,
  })

  const schedules = extractList(scheduleData)
  const schedule = schedules.find((s) =>
    (s.members || []).some(
      (m) => m.id === memberId || m.user_id === userId
    )
  ) || null

  const todayDay = getTodayDayNumber()
  const isWorkDay = schedule
    ? parseWorkDays(schedule.work_days).includes(todayDay)
    : true
  const isHoliday = schedule && !isWorkDay

  const { data: leaveData } = useQuery({
    queryKey: ['leaves-me', companyId],
    queryFn: () => leaveApi.me(companyId),
    enabled: !!companyId,
  })

  const leaves = extractList(leaveData)
  const todayLeave = leaves.find((l) => {
    if (l.status === 'rejected') return false
    const start = l.start_date?.slice(0, 10)
    const end = l.end_date?.slice(0, 10)
    return start && end && today >= start && today <= end
  })
  const isOnLeave = !!todayLeave

  const checkInMutation = useMutation({
    mutationFn: () =>
      attendanceApi.checkIn(companyId, {
        latitude: coords?.latitude,
        longitude: coords?.longitude,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-me-recent', companyId] })
    },
  })

  const checkOutMutation = useMutation({
    mutationFn: () =>
      attendanceApi.checkOut(companyId, {
        latitude: coords?.latitude,
        longitude: coords?.longitude,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-me-recent', companyId] })
    },
  })

  const noSchedule = !schedule
  const tz = activeCompany?.timezone || 'Asia/Makassar'
  const tzLabels = { 'Asia/Jakarta': 'WIB', 'Asia/Pontianak': 'WIB', 'Asia/Makassar': 'WITA', 'Asia/Jayapura': 'WIT' }
  const tzLabel = tzLabels[tz] || tz

  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: tz, hour12: false })
  )

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: tz, hour12: false })
      )
    }, 1000)
    return () => clearInterval(timer)
  }, [tz])

  const canCheckIn =
    status === 'granted' && dalamRadius && !hasCheckedIn && !isHoliday && !isOnLeave && !noSchedule
  const canCheckOut =
    status === 'granted' && dalamRadius && hasCheckedIn && !hasCheckedOut

  return (
    <div className="mx-auto max-w-md space-y-5">
      <Card className="text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">
          {user?.name}
        </h1>
        <p className="mt-1 text-sm font-medium text-ink/50">
          {activeMember?.position || activeMember?.role === 'employee' ? 'Karyawan' : activeMember?.role}
          {' · '}
          {formatTanggal(today)}
        </p>
        <p className="mt-3 font-mono text-3xl font-extrabold tracking-tight text-ink">
          {currentTime.replace(/:/g, '.')}
        </p>
        <p className="mt-0.5 text-xs font-semibold text-ink/40">{tzLabel}</p>

        {noSchedule ? (
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">
              <CalendarOff className="h-12 w-12 text-ink/30" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-ink">Belum Ada Jadwal</h2>
              <p className="mt-1 text-sm font-medium text-ink/50">
                Anda belum ditugaskan ke jadwal kerja. Hubungi admin untuk pengaturan jadwal.
              </p>
            </div>
          </div>
        ) : isHoliday ? (
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-amber-50">
              <PartyPopper className="h-12 w-12 text-amber-500" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-ink">Hari Libur</h2>
              <p className="mt-1 text-sm font-medium text-ink/50">
                Hari ini bukan hari kerja. Selamat beristirahat!
              </p>
            </div>
          </div>
        ) : isOnLeave ? (
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className={`flex h-24 w-24 items-center justify-center rounded-full ${todayLeave.status === 'approved' ? 'bg-blue-50' : 'bg-amber-50'}`}>
              <TreePalm className={`h-12 w-12 ${todayLeave.status === 'approved' ? 'text-blue-500' : 'text-amber-500'}`} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-ink">
                {todayLeave.status === 'approved' ? 'Sedang Izin' : 'Menunggu Persetujuan Izin'}
              </h2>
              <p className="mt-1 text-sm font-medium text-ink/50">
                {todayLeave.reason || (todayLeave.status === 'approved' ? 'Izin Anda telah disetujui untuk hari ini.' : 'Pengajuan izin Anda sedang menunggu persetujuan admin.')}
              </p>
              <Badge variant={todayLeave.status === 'approved' ? 'blue' : 'yellow'} className="mt-3">
                {formatTanggal(todayLeave.start_date)} — {formatTanggal(todayLeave.end_date)}
              </Badge>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-8">
              {status === 'loading' || status === 'idle' ? (
                <div className="flex h-48 items-center justify-center rounded-2xl border border-black/5 bg-cream/30">
                  <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
                </div>
              ) : status === 'denied' || status === 'error' ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-center text-sm font-medium text-red-600">
                  GPS tidak aktif. Aktifkan izin lokasi pada browser untuk absensi.
                </div>
              ) : coords && activeCompany?.latitude != null && activeCompany?.longitude != null ? (
              <div className="overflow-hidden rounded-2xl border border-black/5">
                <MapContainer
                  center={[Number(activeCompany.latitude), Number(activeCompany.longitude)]}
                  zoom={16}
                  scrollWheelZoom={false}
                  className="h-48 w-full"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <Marker
                    position={[Number(activeCompany.latitude), Number(activeCompany.longitude)]}
                    icon={companyIcon}
                  />
                  {activeCompany.radius_meter && (
                    <Circle
                      center={[Number(activeCompany.latitude), Number(activeCompany.longitude)]}
                      radius={Number(activeCompany.radius_meter)}
                      pathOptions={{
                        color: '#10b981',
                        fillColor: '#10b981',
                        fillOpacity: 0.1,
                        weight: 2,
                      }}
                    />
                  )}
                  <Marker
                    position={[coords.latitude, coords.longitude]}
                    icon={userIcon}
                  />
                </MapContainer>
                <div className="flex items-center justify-between bg-cream/50 px-4 py-2 text-xs font-medium text-ink/50">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-red-500" /> Kantor
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-500" /> Lokasi Anda
                  </span>
                </div>
              </div>
              ) : null}
              {status === 'granted' && (
                <div className="mt-3 flex justify-center">
                  <Badge variant={dalamRadius ? 'green' : 'red'}>
                    {dalamRadius ? 'Dalam Jangkauan' : 'Di Luar Jangkauan'} · {formatJarak(jarak)}
                  </Badge>
                </div>
              )}
            </div>

            <button
              onClick={refresh}
              className="mx-auto mt-3 flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-xs font-semibold text-ink/40 transition-colors hover:bg-cream hover:text-ink"
            >
              <RefreshCw className="h-3 w-3" />
              Perbarui Lokasi
            </button>

            <div className="mt-8 flex gap-3">
              <Button
                size="lg"
                className="flex-1"
                disabled={!canCheckIn}
                loading={checkInMutation.isPending}
                onClick={() => checkInMutation.mutate()}
              >
                <LogIn className="h-5 w-5" />
                Masuk
              </Button>
              <Button
                size="lg"
                className="flex-1 !bg-red-500 hover:!bg-red-600"
                disabled={!canCheckOut}
                loading={checkOutMutation.isPending}
                onClick={() => checkOutMutation.mutate()}
              >
                <LogOut className="h-5 w-5" />
                Keluar
              </Button>
            </div>

            {(checkInMutation.isError || checkOutMutation.isError) && (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-600">
                {checkInMutation.error?.response?.data?.message ||
                  checkOutMutation.error?.response?.data?.message ||
                  'Gagal mencatat absensi.'}
              </div>
            )}

            {hasCheckedIn && (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700">
                Masuk: {formatJam(todayRecord.check_in_time || todayRecord.check_in)}
                {hasCheckedOut && ` · Keluar: ${formatJam(todayRecord.check_out_time || todayRecord.check_out)}`}
              </div>
            )}
          </>
        )}

        {schedule && !noSchedule && !isHoliday && !isOnLeave && (() => {
          const startTime = schedule.start_time?.slice(0, 5) || ''
          const endTime = schedule.end_time?.slice(0, 5) || ''
          const cib = schedule.checkin_open_before ?? 30
          const cca = schedule.checkin_close_after ?? 30
          const cob = schedule.checkout_open_before ?? 30
          const coca = schedule.checkout_close_after ?? 30

          const offsetTime = (time, minutes) => {
            if (!time) return ''
            const [h, m] = time.split(':').map(Number)
            const total = h * 60 + m + minutes
            const hh = String(Math.floor(((total % 1440) + 1440) % 1440 / 60)).padStart(2, '0')
            const mm = String(((total % 1440) + 1440) % 1440 % 60).padStart(2, '0')
            return `${hh}.${mm}`
          }

          return (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-center gap-2 text-sm font-medium text-ink/40">
                <Clock className="h-4 w-4" />
                Jam Masuk: {startTime.replace(':', '.')} · Jam Pulang: {endTime.replace(':', '.')}
              </div>
              <div className="flex justify-center gap-4 text-xs font-medium text-ink/30">
                <span>Check-in: {offsetTime(startTime, -cib)} – {offsetTime(startTime, cca)}</span>
                <span>Check-out: {offsetTime(endTime, -cob)} – {offsetTime(endTime, coca)}</span>
              </div>
            </div>
          )
        })()}
      </Card>

      <Card>
        <h2 className="mb-4 text-lg font-extrabold text-ink">7 Hari Terakhir</h2>
        {historyLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
          </div>
        ) : history.length === 0 ? (
          <p className="py-6 text-center text-sm font-medium text-ink/40">
            Belum ada riwayat absensi.
          </p>
        ) : (
          <div className="space-y-3">
            {history.slice(0, 7).map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-2xl border border-black/5 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-bold text-ink">
                    {formatTanggal(r.date || r.created_at)}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-ink/40">
                    {(r.check_in_time || r.check_in) ? formatJamPendek(r.check_in_time || r.check_in) : '-'}
                    {' — '}
                    {(r.check_out_time || r.check_out) ? formatJamPendek(r.check_out_time || r.check_out) : '-'}
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
