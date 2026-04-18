import { useQuery } from '@tanstack/react-query'
import {
  UserCheck,
  Clock,
  FileText,
  UserX,
  MapPin,
  Loader2,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { attendanceApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/Badge'
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table'
import {
  formatTanggal,
  formatJamPendek,
  formatTanggalPendek,
  hariIni,
  hariDalamMinggu,
} from '../../utils/format'

const HARI_LABEL = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum']

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
  }
  return (
    <Card className="flex items-center gap-4 p-6">
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${colors[color]}`}
      >
        <Icon className="h-6 w-6" strokeWidth={2} />
      </div>
      <div>
        <p className="text-sm font-semibold text-ink/50">{label}</p>
        <p className="text-2xl font-extrabold tracking-tight text-ink">
          {value}
        </p>
      </div>
    </Card>
  )
}

function WeeklyChart({ data }) {
  const days = hariDalamMinggu()
  const maxVal = Math.max(
    ...days.map((d) => {
      const day = data?.[d]
      return day ? (day.present || 0) + (day.late || 0) : 0
    }),
    1
  )

  return (
    <Card className="p-6">
      <h3 className="mb-6 text-lg font-extrabold text-ink">
        Tren Kehadiran Minggu Ini
      </h3>
      <div className="flex items-end gap-3">
        {days.map((dateStr, i) => {
          const day = data?.[dateStr]
          const present = day?.present || 0
          const late = day?.late || 0
          const total = present + late
          const pct = total > 0 ? (total / maxVal) * 100 : 0
          const todayStr = hariIni()
          const isToday = dateStr === todayStr

          return (
            <div key={dateStr} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-xs font-bold text-ink/40">{total}</span>
              <div className="relative h-32 w-full">
                <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
                  <div
                    className={`w-full max-w-[40px] rounded-xl transition-all ${
                      isToday ? 'bg-brand-500' : 'bg-brand-100'
                    }`}
                    style={{ height: `${Math.max(pct, 4)}%` }}
                  />
                </div>
              </div>
              <span
                className={`text-xs font-bold ${
                  isToday ? 'text-brand-500' : 'text-ink/40'
                }`}
              >
                {HARI_LABEL[i]}
              </span>
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-brand-500" />
          <span className="text-xs font-semibold text-ink/50">Hari Ini</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-brand-100" />
          <span className="text-xs font-semibold text-ink/50">Hari Lain</span>
        </div>
      </div>
    </Card>
  )
}

function LocationCard() {
  const activeCompany = useAuthStore((s) => s.activeCompany)

  if (!activeCompany) return null

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50">
          <MapPin className="h-5 w-5 text-brand-500" strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="text-lg font-extrabold text-ink">Lokasi Kantor</h3>
          <p className="text-sm font-medium text-ink/50">
            {activeCompany.name}
          </p>
        </div>
      </div>
      <div className="space-y-2.5">
        <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
          <span className="text-sm font-medium text-ink/60">Latitude</span>
          <span className="text-sm font-bold text-ink">
            {activeCompany.latitude ?? '-'}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
          <span className="text-sm font-medium text-ink/60">Longitude</span>
          <span className="text-sm font-bold text-ink">
            {activeCompany.longitude ?? '-'}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
          <span className="text-sm font-medium text-ink/60">Radius</span>
          <span className="text-sm font-bold text-ink">
            {activeCompany.radius_meter ?? '-'}m
          </span>
        </div>
      </div>
    </Card>
  )
}

function TodayTable({ records }) {
  if (!records || records.length === 0) {
    return (
      <Card className="p-6">
        <h3 className="mb-4 text-lg font-extrabold text-ink">
          Absensi Hari Ini
        </h3>
        <p className="py-10 text-center text-sm font-medium text-ink/40">
          Belum ada data absensi hari ini.
        </p>
      </Card>
    )
  }

  return (
    <Card className="p-0 overflow-hidden">
      <div className="px-6 pt-6 pb-2">
        <h3 className="text-lg font-extrabold text-ink">Absensi Hari Ini</h3>
        <p className="text-sm font-medium text-ink/50">
          {formatTanggal(hariIni())}
        </p>
      </div>
      <Table>
        <Thead>
          <Th>Nama</Th>
          <Th>Jam Masuk</Th>
          <Th>Jam Keluar</Th>
          <Th>Status</Th>
          <Th>Lokasi Valid</Th>
        </Thead>
        <Tbody>
          {records.map((r) => (
            <Tr key={r.id}>
              <Td className="font-bold text-ink">
                {r.user?.name || r.member?.user?.name || r.name || '-'}
              </Td>
              <Td>{formatJamPendek(r.check_in_time || r.check_in)}</Td>
              <Td>{formatJamPendek(r.check_out_time || r.check_out)}</Td>
              <Td>
                <StatusBadge status={r.status} />
              </Td>
              <Td>
                {r.is_location_valid == null ? (
                  <span className="text-ink/30">-</span>
                ) : r.is_location_valid ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-400" />
                )}
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Card>
  )
}

export default function Dashboard() {
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const companyId = activeCompany?.id

  const today = hariIni()

  const { data, isLoading } = useQuery({
    queryKey: ['attendance', companyId, today],
    queryFn: () => attendanceApi.list(companyId, { date: today }),
    enabled: !!companyId,
  })

  const records = (() => {
    if (!data) return []
    if (Array.isArray(data)) return data
    if (Array.isArray(data.data)) return data.data
    if (Array.isArray(data.attendances)) return data.attendances
    return []
  })()

  const stats = {
    present: records.filter((r) => r.status === 'present').length,
    late: records.filter((r) => r.status === 'late').length,
    leave: records.filter((r) => r.status === 'leave').length,
    absent: records.filter((r) => r.status === 'absent').length,
  }

  const weekDays = hariDalamMinggu()
  const chartData = {}
  weekDays.forEach((d) => {
    chartData[d] = { present: 0, late: 0 }
  })
  records.forEach((r) => {
    const dateKey = r.date || (r.check_in ? r.check_in.slice(0, 10) : null)
    if (dateKey && chartData[dateKey]) {
      if (r.status === 'present') chartData[dateKey].present++
      if (r.status === 'late') chartData[dateKey].late++
    }
  })

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" strokeWidth={2.5} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Dashboard
        </h1>
        <p className="mt-1 text-sm font-medium text-ink/50">
          {formatTanggal(today)} · {activeCompany?.name}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={UserCheck}
          label="Hadir"
          value={stats.present}
          color="green"
        />
        <StatCard
          icon={Clock}
          label="Terlambat"
          value={stats.late}
          color="amber"
        />
        <StatCard
          icon={FileText}
          label="Izin"
          value={stats.leave}
          color="blue"
        />
        <StatCard
          icon={UserX}
          label="Absen"
          value={stats.absent}
          color="red"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <WeeklyChart data={chartData} />
        </div>
        <LocationCard />
      </div>

      <TodayTable records={records} />
    </div>
  )
}
