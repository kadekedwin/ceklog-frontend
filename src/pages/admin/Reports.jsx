import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Loader2,
  BarChart3,
  Download,
  UserCheck,
  Clock,
  UserX,
  FileText,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { reportApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table'

function extractData(data) {
  if (!data) return null
  if (data.data) return data.data
  return data
}

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

function StatCard({ icon: Icon, label, value, color }) {
  const colors = {
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    blue: 'bg-blue-50 text-blue-600',
  }
  return (
    <Card className="flex items-center gap-4 p-5">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${colors[color]}`}
      >
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>
      <div>
        <p className="text-xs font-semibold text-ink/50">{label}</p>
        <p className="text-xl font-extrabold tracking-tight text-ink">{value}</p>
      </div>
    </Card>
  )
}

export default function Reports() {
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const companyId = activeCompany?.id
  const now = new Date()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [exporting, setExporting] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['reports-summary', companyId, month, year],
    queryFn: () => reportApi.summary(companyId, { month, year }),
    enabled: !!companyId,
  })

  const report = extractData(data)
  const members = report?.members || report?.data || []
  const totals = report?.totals || {}
  const period = report?.period || {}

  const handleExport = async (format) => {
    setExporting(true)
    try {
      const startDate = period.start_date || `${year}-${String(month).padStart(2, '0')}-01`
      const endDate = period.end_date || `${year}-${String(month).padStart(2, '0')}-31`
      const res = await reportApi.exportFile(companyId, {
        format,
        start_date: startDate,
        end_date: endDate,
      })
      const blob = new Blob([res.data])
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `laporan-${activeCompany?.name || 'report'}-${year}-${month}.${format === 'csv' ? 'csv' : 'xlsx'}`
      a.click()
      window.URL.revokeObjectURL(url)
    } catch {
      void 0
    }
    setExporting(false)
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2
          className="h-8 w-8 animate-spin text-brand-500"
          strokeWidth={2.5}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            Laporan
          </h1>
          <p className="mt-1 text-sm font-medium text-ink/50">
            {BULAN[month - 1]} {year} · {activeCompany?.name}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="md"
            variant="secondary"
            loading={exporting}
            onClick={() => handleExport('csv')}
          >
            <Download className="h-4 w-4" />
            CSV
          </Button>
          <Button
            size="md"
            loading={exporting}
            onClick={() => handleExport('xlsx')}
          >
            <Download className="h-4 w-4" />
            Excel
          </Button>
        </div>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink/50">
              Bulan
            </label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="h-11 rounded-xl border border-black/5 bg-white px-4 pr-8 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            >
              {BULAN.map((b, i) => (
                <option key={i} value={i + 1}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink/50">
              Tahun
            </label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="h-11 rounded-xl border border-black/5 bg-white px-4 pr-8 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            >
              {Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i).map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={UserCheck}
          label="Total Hadir"
          value={totals.present ?? 0}
          color="green"
        />
        <StatCard
          icon={Clock}
          label="Total Terlambat"
          value={totals.late ?? 0}
          color="amber"
        />
        <StatCard
          icon={UserX}
          label="Total Absen"
          value={totals.absent ?? 0}
          color="red"
        />
        <StatCard
          icon={FileText}
          label="Total Izin"
          value={totals.leave ?? 0}
          color="blue"
        />
      </div>

      {members.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
            <BarChart3 className="h-6 w-6 text-brand-500" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-extrabold text-ink">
            Tidak ada data
          </h2>
          <p className="mt-2 text-sm font-medium text-ink/50">
            Tidak ditemukan data laporan untuk periode ini.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <Thead>
              <Th>Nama</Th>
              <Th>Role</Th>
              <Th>Hadir</Th>
              <Th>Terlambat</Th>
              <Th>Absen</Th>
              <Th>Izin</Th>
            </Thead>
            <Tbody>
              {members.map((m) => {
                const name = m.user?.name || m.name || '-'
                const b = m.breakdown || {}
                return (
                  <Tr key={m.member_id || m.id}>
                    <Td className="font-bold text-ink">{name}</Td>
                    <Td>
                      <Badge variant={m.role === 'admin' ? 'blue' : 'gray'}>
                        {m.role === 'admin' ? 'Admin' : 'Karyawan'}
                      </Badge>
                    </Td>
                    <Td>
                      <span className="font-bold text-emerald-600">{b.present ?? 0}</span>
                    </Td>
                    <Td>
                      <span className="font-bold text-amber-600">{b.late ?? 0}</span>
                    </Td>
                    <Td>
                      <span className="font-bold text-red-600">{b.absent ?? 0}</span>
                    </Td>
                    <Td>
                      <span className="font-bold text-blue-600">{b.leave ?? 0}</span>
                    </Td>
                  </Tr>
                )
              })}
            </Tbody>
          </Table>
        </Card>
      )}
    </div>
  )
}
