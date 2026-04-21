import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Loader2,
  ClipboardList,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { attendanceApi, memberApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { Badge, StatusBadge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table'
import { Modal } from '../../components/ui/Modal'
import { formatTanggal, formatJamPendek, hariIni } from '../../utils/format'

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data?.data)) return data.data.data
  if (Array.isArray(data.data)) return data.data
  return []
}

const correctionSchema = z.object({
  status: z.enum(['present', 'late', 'absent', 'leave']),
  note: z.string().optional(),
})

export default function Attendance() {
  const queryClient = useQueryClient()
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const companyId = activeCompany?.id
  const today = hariIni()

  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(today)
  const [memberId, setMemberId] = useState('')
  const [correcting, setCorrecting] = useState(null)
  const [correctionError, setCorrectionError] = useState('')
  const [deleting, setDeleting] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['attendance-admin', companyId, startDate, endDate, memberId],
    queryFn: () =>
      attendanceApi.list(companyId, {
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        member_id: memberId || undefined,
      }),
    enabled: !!companyId,
  })

  const records = extractList(data)

  const { data: memberData } = useQuery({
    queryKey: ['members', companyId],
    queryFn: () => memberApi.list(companyId),
    enabled: !!companyId,
  })

  const allMembers = extractList(memberData)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(correctionSchema),
    defaultValues: { status: 'present', note: '' },
  })

  const correctionMutation = useMutation({
    mutationFn: (payload) =>
      attendanceApi.correct(companyId, correcting.id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-admin', companyId] })
      setCorrecting(null)
      setCorrectionError('')
      reset()
    },
    onError: (err) => {
      const data = err?.response?.data
      const fieldErr = data?.errors && Object.values(data.errors)?.[0]?.[0]
      setCorrectionError(fieldErr || data?.message || 'Gagal menyimpan koreksi.')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (attendanceId) => attendanceApi.remove(companyId, attendanceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-admin', companyId] })
      setDeleting(null)
    },
  })

  const openCorrection = (record) => {
    setCorrecting(record)
    setCorrectionError('')
    reset({
      status: record.status || 'present',
      note: record.note || '',
    })
  }

  const closeCorrection = () => {
    setCorrecting(null)
    setCorrectionError('')
    reset()
  }

  const onCorrect = (values) => {
    setCorrectionError('')
    correctionMutation.mutate(values)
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
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">
          Absensi
        </h1>
        <p className="mt-1 text-sm font-medium text-ink/50">
          {records.length} data · {activeCompany?.name}
        </p>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink/50">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-11 rounded-xl border border-black/5 bg-white px-4 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink/50">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-11 rounded-xl border border-black/5 bg-white px-4 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink/50">
              Anggota
            </label>
            <select
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="h-11 rounded-xl border border-black/5 bg-white px-4 pr-8 text-sm font-medium text-ink focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            >
              <option value="">Semua</option>
              {allMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.user?.name || m.name || `#${m.id}`}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {records.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
            <ClipboardList className="h-6 w-6 text-brand-500" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-extrabold text-ink">
            Tidak ada data
          </h2>
          <p className="mt-2 text-sm font-medium text-ink/50">
            Tidak ditemukan data absensi untuk filter yang dipilih.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <Thead>
              <Th>Nama</Th>
              <Th>Tanggal</Th>
              <Th>Jam Masuk</Th>
              <Th>Jam Keluar</Th>
              <Th>Status</Th>
              <Th>Lokasi Valid</Th>
              <Th>Catatan</Th>
              <Th className="text-right">Aksi</Th>
            </Thead>
            <Tbody>
              {records.map((r) => {
                const name =
                  r.member?.user?.name || r.user?.name || r.name || '-'
                return (
                  <Tr key={r.id}>
                    <Td className="font-bold text-ink">{name}</Td>
                    <Td>{r.date ? formatTanggal(r.date) : '-'}</Td>
                    <Td>{formatJamPendek(r.check_in_time)}</Td>
                    <Td>{formatJamPendek(r.check_out_time)}</Td>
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
                    <Td>
                      <span className="text-ink/50">{r.note || '-'}</span>
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openCorrection(r)}
                          title="Koreksi"
                          className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-brand-50 hover:text-brand-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleting(r)}
                          title="Hapus"
                          className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </Td>
                  </Tr>
                )
              })}
            </Tbody>
          </Table>
        </Card>
      )}

      <Modal
        open={correcting !== null}
        onClose={closeCorrection}
        title="Koreksi Absensi"
      >
        {correcting && (
          <div className="mb-5 rounded-2xl bg-cream px-4 py-3">
            <p className="text-sm font-bold text-ink">
              {correcting.member?.user?.name || correcting.user?.name || '-'}
            </p>
            <p className="text-xs font-medium text-ink/50">
              {correcting.date ? formatTanggal(correcting.date) : '-'} · Masuk: {formatJamPendek(correcting.check_in_time)} · Keluar: {formatJamPendek(correcting.check_out_time)}
            </p>
          </div>
        )}
        <form onSubmit={handleSubmit(onCorrect)} className="space-y-5">
          <div className="w-full">
            <label className="mb-2 block text-sm font-semibold text-ink">
              Status
            </label>
            <select
              {...register('status')}
              className="h-14 w-full appearance-none rounded-pill border border-black/5 bg-white px-6 text-sm font-medium text-ink transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            >
              <option value="present">Hadir</option>
              <option value="late">Terlambat</option>
              <option value="absent">Absen</option>
              <option value="leave">Izin</option>
            </select>
            {errors.status?.message && (
              <p className="mt-2 pl-2 text-xs font-medium text-red-500">
                {errors.status.message}
              </p>
            )}
          </div>
          <Input
            label="Catatan"
            placeholder="Alasan koreksi..."
            error={errors.note?.message}
            {...register('note')}
          />
          {correctionError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-600">
              {correctionError}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={closeCorrection}
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="md"
              loading={correctionMutation.isPending}
            >
              <Pencil className="h-4 w-4" />
              Simpan
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title="Hapus Absensi"
      >
        {deleting && (
          <>
            <p className="text-sm font-medium text-ink/70">
              Yakin ingin menghapus data absensi{' '}
              <span className="font-bold text-ink">
                {deleting.member?.user?.name || deleting.user?.name || '-'}
              </span>{' '}
              pada{' '}
              <span className="font-bold text-ink">
                {deleting.date ? formatTanggal(deleting.date) : '-'}
              </span>
              ?
            </p>
            {deleteMutation.isError && (
              <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-600">
                {deleteMutation.error?.response?.data?.message || 'Gagal menghapus data.'}
              </div>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={() => setDeleting(null)}
              >
                Batal
              </Button>
              <Button
                size="md"
                className="!bg-red-500 hover:!bg-red-600"
                loading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deleting.id)}
              >
                <Trash2 className="h-4 w-4" />
                Hapus
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
