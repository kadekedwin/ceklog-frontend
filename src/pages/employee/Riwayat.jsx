import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Loader2, CalendarDays } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { attendanceApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { StatusBadge } from '../../components/ui/Badge'
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table'
import { formatTanggal, formatJamPendek } from '../../utils/format'

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data?.data)) return data.data.data
  if (Array.isArray(data.data)) return data.data
  return []
}

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

export default function Riwayat() {
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const companyId = activeCompany?.id

  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())

  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const endDate = new Date(year, month, 0).toISOString().slice(0, 10)

  const { data, isLoading } = useQuery({
    queryKey: ['attendance-me', companyId, year, month],
    queryFn: () => attendanceApi.me(companyId, { start_date: startDate, end_date: endDate }),
    enabled: !!companyId,
  })

  const records = extractList(data)

  const years = []
  for (let y = now.getFullYear(); y >= now.getFullYear() - 2; y--) {
    years.push(y)
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" strokeWidth={2.5} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            Riwayat
          </h1>
          <p className="mt-1 text-sm font-medium text-ink/50">
            Riwayat absensi bulanan
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="rounded-2xl border border-black/10 bg-white px-3 py-2 text-sm font-medium text-ink outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            {MONTHS.map((label, i) => (
              <option key={i + 1} value={i + 1}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-2xl border border-black/10 bg-white px-3 py-2 text-sm font-medium text-ink outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {records.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
            <CalendarDays className="h-6 w-6 text-brand-500" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-extrabold text-ink">
            Belum ada riwayat
          </h2>
          <p className="mt-2 text-sm font-medium text-ink/50">
            Tidak ada data absensi untuk {MONTHS[month - 1]} {year}.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <Thead>
              <Th>Tanggal</Th>
              <Th>Jam Masuk</Th>
              <Th>Jam Keluar</Th>
              <Th>Status</Th>
              <Th>Catatan</Th>
            </Thead>
            <Tbody>
              {records.map((r) => (
                <Tr key={r.id}>
                  <Td className="font-bold text-ink">
                    {formatTanggal(r.date || r.created_at)}
                  </Td>
                  <Td>{formatJamPendek(r.check_in_time || r.check_in)}</Td>
                  <Td>{formatJamPendek(r.check_out_time || r.check_out)}</Td>
                  <Td>
                    <StatusBadge status={r.status} />
                  </Td>
                  <Td>
                    <span className="text-ink/60">{r.note || r.catatan || '-'}</span>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Card>
      )}
    </div>
  )
}
