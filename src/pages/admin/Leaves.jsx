import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Loader2,
  FileText,
  Check,
  X,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { leaveApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table'
import { formatTanggal } from '../../utils/format'

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data?.data)) return data.data.data
  if (Array.isArray(data.data)) return data.data
  return []
}

const TABS = [
  { key: 'pending', label: 'Pending' },
  { key: '', label: 'Semua' },
]

const STATUS_VARIANT = {
  pending: 'yellow',
  approved: 'green',
  rejected: 'red',
}

const STATUS_LABEL = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
}

export default function Leaves() {
  const queryClient = useQueryClient()
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const companyId = activeCompany?.id
  const [tab, setTab] = useState('pending')

  const { data, isLoading } = useQuery({
    queryKey: ['leaves-admin', companyId, tab],
    queryFn: () => leaveApi.list(companyId, tab ? { status: tab } : undefined),
    enabled: !!companyId,
  })

  const leaves = extractList(data)

  const approveMutation = useMutation({
    mutationFn: (leaveId) => leaveApi.approve(companyId, leaveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves-admin', companyId] })
    },
  })

  const rejectMutation = useMutation({
    mutationFn: (leaveId) => leaveApi.reject(companyId, leaveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves-admin', companyId] })
    },
  })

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
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Izin
        </h1>
        <p className="mt-1 text-sm font-medium text-ink/50">
          {leaves.length} pengajuan · {activeCompany?.name}
        </p>
      </div>

      <div className="flex gap-1 rounded-2xl bg-black/5 p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.key
                ? 'bg-white text-ink shadow-sm'
                : 'text-ink/50 hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {leaves.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
            <FileText className="h-6 w-6 text-brand-500" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-extrabold text-ink">
            Tidak ada pengajuan
          </h2>
          <p className="mt-2 text-sm font-medium text-ink/50">
            {tab === 'pending'
              ? 'Tidak ada pengajuan izin yang menunggu persetujuan.'
              : 'Tidak ditemukan data pengajuan izin.'}
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <Thead>
              <Th>Nama</Th>
              <Th>Tanggal Mulai</Th>
              <Th>Tanggal Selesai</Th>
              <Th>Alasan</Th>
              <Th>Status</Th>
              {tab === 'pending' && <Th className="text-right">Aksi</Th>}
            </Thead>
            <Tbody>
              {leaves.map((l) => {
                const name =
                  l.member?.user?.name || l.user?.name || l.name || '-'
                return (
                  <Tr key={l.id}>
                    <Td className="font-bold text-ink">{name}</Td>
                    <Td>{l.start_date ? formatTanggal(l.start_date) : '-'}</Td>
                    <Td>{l.end_date ? formatTanggal(l.end_date) : '-'}</Td>
                    <Td>
                      <span className="text-ink/60">{l.reason || '-'}</span>
                    </Td>
                    <Td>
                      <Badge variant={STATUS_VARIANT[l.status] || 'gray'}>
                        {STATUS_LABEL[l.status] || l.status}
                      </Badge>
                    </Td>
                    {tab === 'pending' && (
                      <Td>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => approveMutation.mutate(l.id)}
                            disabled={approveMutation.isPending}
                            title="Setujui"
                            className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-emerald-50 hover:text-emerald-600"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => rejectMutation.mutate(l.id)}
                            disabled={rejectMutation.isPending}
                            title="Tolak"
                            className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </Td>
                    )}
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
