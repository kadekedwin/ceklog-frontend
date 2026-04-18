import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Loader2,
  FileText,
  Plus,
  Trash2,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { leaveApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table'
import { Modal } from '../../components/ui/Modal'
import { formatTanggal } from '../../utils/format'

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data?.data)) return data.data.data
  if (Array.isArray(data.data)) return data.data
  return []
}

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

const leaveSchema = z.object({
  start_date: z.string().min(1, 'Tanggal mulai wajib diisi'),
  end_date: z.string().min(1, 'Tanggal selesai wajib diisi'),
  reason: z.string().min(3, 'Alasan minimal 3 karakter'),
})

export default function Izin() {
  const queryClient = useQueryClient()
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const companyId = activeCompany?.id
  const [formOpen, setFormOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const [cancelling, setCancelling] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['leaves-me', companyId],
    queryFn: () => leaveApi.me(companyId),
    enabled: !!companyId,
  })

  const leaves = extractList(data)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(leaveSchema),
    defaultValues: { start_date: '', end_date: '', reason: '' },
  })

  const createMutation = useMutation({
    mutationFn: (payload) => leaveApi.create(companyId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves-me', companyId] })
      setFormOpen(false)
      setFormError('')
      reset()
    },
    onError: (err) => {
      const data = err?.response?.data
      const fieldErr = data?.errors && Object.values(data.errors)?.[0]?.[0]
      setFormError(fieldErr || data?.message || 'Gagal mengajukan izin.')
    },
  })

  const cancelMutation = useMutation({
    mutationFn: (leaveId) => leaveApi.cancel(companyId, leaveId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves-me', companyId] })
      setCancelling(null)
    },
  })

  const onSubmit = (values) => {
    setFormError('')
    createMutation.mutate(values)
  }

  const closeForm = () => {
    setFormOpen(false)
    setFormError('')
    reset()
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
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            Izin
          </h1>
          <p className="mt-1 text-sm font-medium text-ink/50">
            {leaves.length} pengajuan
          </p>
        </div>
        <Button size="md" onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4" />
          Ajukan
        </Button>
      </div>

      {leaves.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
            <FileText className="h-6 w-6 text-brand-500" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-extrabold text-ink">
            Belum ada pengajuan
          </h2>
          <p className="mt-2 text-sm font-medium text-ink/50">
            Ajukan izin jika Anda tidak dapat hadir.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <Thead>
              <Th>Tanggal</Th>
              <Th>Alasan</Th>
              <Th>Status</Th>
              <Th className="text-right">Aksi</Th>
            </Thead>
            <Tbody>
              {leaves.map((l) => (
                <Tr key={l.id}>
                  <Td className="font-bold text-ink">
                    {formatTanggal(l.start_date)}{l.end_date && l.end_date?.slice(0, 10) !== l.start_date?.slice(0, 10) ? ` — ${formatTanggal(l.end_date)}` : ''}
                  </Td>
                  <Td>
                    <span className="text-ink/60">{l.reason || '-'}</span>
                  </Td>
                  <Td>
                    <Badge variant={STATUS_VARIANT[l.status] || 'gray'}>
                      {STATUS_LABEL[l.status] || l.status}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end">
                      {l.status === 'pending' && (
                        <button
                          onClick={() => setCancelling(l.id)}
                          disabled={cancelMutation.isPending}
                          title="Batalkan"
                          className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Card>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title="Ajukan Izin"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Tanggal Mulai"
              type="date"
              error={errors.start_date?.message}
              {...register('start_date')}
            />
            <Input
              label="Tanggal Selesai"
              type="date"
              error={errors.end_date?.message}
              {...register('end_date')}
            />
          </div>
          <div className="w-full">
            <label className="mb-2 block text-sm font-semibold text-ink">
              Alasan
            </label>
            <textarea
              {...register('reason')}
              rows={3}
              placeholder="Tuliskan alasan izin..."
              className="w-full rounded-2xl border border-black/5 bg-white px-5 py-4 text-sm font-medium text-ink placeholder:text-ink/40 transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
            {errors.reason?.message && (
              <p className="mt-2 pl-2 text-xs font-medium text-red-500">
                {errors.reason.message}
              </p>
            )}
          </div>
          {formError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-600">
              {formError}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={closeForm}
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="md"
              loading={createMutation.isPending}
            >
              <Plus className="h-4 w-4" />
              Ajukan
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={cancelling !== null}
        onClose={() => setCancelling(null)}
        title="Batalkan Pengajuan"
      >
        <p className="text-sm font-medium text-ink/60">
          Pengajuan izin yang dibatalkan tidak dapat dikembalikan. Yakin ingin melanjutkan?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="ghost"
            size="md"
            onClick={() => setCancelling(null)}
          >
            Kembali
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={cancelMutation.isPending}
            onClick={() => {
              if (cancelling) cancelMutation.mutate(cancelling)
            }}
            className="!bg-red-500 hover:!bg-red-600"
          >
            <Trash2 className="h-4 w-4" />
            Batalkan
          </Button>
        </div>
      </Modal>
    </div>
  )
}
