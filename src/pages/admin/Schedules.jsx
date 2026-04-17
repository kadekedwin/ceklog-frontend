import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  CalendarClock,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { scheduleApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table'
import { Modal } from '../../components/ui/Modal'

const DAYS = [
  { value: 1, label: 'Sen' },
  { value: 2, label: 'Sel' },
  { value: 3, label: 'Rab' },
  { value: 4, label: 'Kam' },
  { value: 5, label: 'Jum' },
  { value: 6, label: 'Sab' },
  { value: 7, label: 'Min' },
]

const scheduleSchema = z.object({
  name: z.string().min(1, 'Nama jadwal wajib diisi'),
  start_time: z.string().min(1, 'Jam masuk wajib diisi'),
  end_time: z.string().min(1, 'Jam keluar wajib diisi'),
  work_days: z
    .array(z.number())
    .min(1, 'Pilih minimal 1 hari kerja'),
})

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data)) return data.data
  if (Array.isArray(data.schedules)) return data.schedules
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

function formatWorkDays(days) {
  const parsed = parseWorkDays(days)
  return DAYS.filter((d) => parsed.includes(d.value)).map((d) => d.label)
}

export default function Schedules() {
  const queryClient = useQueryClient()
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const companyId = activeCompany?.id
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [formError, setFormError] = useState('')
  const [removing, setRemoving] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['schedules', companyId],
    queryFn: () => scheduleApi.list(companyId),
    enabled: !!companyId,
  })

  const schedules = extractList(data)

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(scheduleSchema),
    defaultValues: { name: '', start_time: '', end_time: '', work_days: [] },
  })

  const openCreate = () => {
    setEditing(null)
    setFormError('')
    reset({ name: '', start_time: '', end_time: '', work_days: [] })
    setModalOpen(true)
  }

  const openEdit = (schedule) => {
    setEditing(schedule)
    setFormError('')
    reset({
      name: schedule.name,
      start_time: schedule.start_time?.slice(0, 5) || '',
      end_time: schedule.end_time?.slice(0, 5) || '',
      work_days: parseWorkDays(schedule.work_days),
    })
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditing(null)
    setFormError('')
    reset()
  }

  const saveMutation = useMutation({
    mutationFn: (payload) => {
      const body = { ...payload, work_days: payload.work_days.join(',') }
      if (editing) return scheduleApi.update(companyId, editing.id, body)
      return scheduleApi.create(companyId, body)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules', companyId] })
      closeModal()
    },
    onError: (err) => {
      const data = err?.response?.data
      const fieldErr = data?.errors && Object.values(data.errors)?.[0]?.[0]
      setFormError(fieldErr || data?.message || 'Gagal menyimpan jadwal.')
    },
  })

  const removeMutation = useMutation({
    mutationFn: (scheduleId) => scheduleApi.remove(companyId, scheduleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedules', companyId] })
      setRemoving(null)
    },
  })

  const onSubmit = (values) => {
    setFormError('')
    saveMutation.mutate(values)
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
            Jadwal
          </h1>
          <p className="mt-1 text-sm font-medium text-ink/50">
            {schedules.length} jadwal · {activeCompany?.name}
          </p>
        </div>
        <Button size="md" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Tambah
        </Button>
      </div>

      {schedules.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
            <CalendarClock className="h-6 w-6 text-brand-500" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-extrabold text-ink">
            Belum ada jadwal
          </h2>
          <p className="mt-2 text-sm font-medium text-ink/50">
            Buat jadwal kerja untuk mengatur jam masuk dan keluar karyawan.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <Thead>
              <Th>Nama Jadwal</Th>
              <Th>Jam Masuk</Th>
              <Th>Jam Keluar</Th>
              <Th>Hari Kerja</Th>
              <Th className="text-right">Aksi</Th>
            </Thead>
            <Tbody>
              {schedules.map((s) => (
                <Tr key={s.id}>
                  <Td className="font-bold text-ink">{s.name}</Td>
                  <Td>{s.start_time?.slice(0, 5) || '-'}</Td>
                  <Td>{s.end_time?.slice(0, 5) || '-'}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      {formatWorkDays(s.work_days).map((day) => (
                        <Badge key={day} variant="blue">
                          {day}
                        </Badge>
                      ))}
                    </div>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openEdit(s)}
                        title="Edit jadwal"
                        className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-brand-50 hover:text-brand-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setRemoving(s.id)}
                        disabled={removeMutation.isPending}
                        title="Hapus jadwal"
                        className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Card>
      )}

      <Modal
        open={modalOpen}
        onClose={closeModal}
        title={editing ? 'Edit Jadwal' : 'Tambah Jadwal'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Nama Jadwal"
            placeholder="Contoh: Shift Pagi"
            error={errors.name?.message}
            {...register('name')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Jam Masuk"
              type="time"
              error={errors.start_time?.message}
              {...register('start_time')}
            />
            <Input
              label="Jam Keluar"
              type="time"
              error={errors.end_time?.message}
              {...register('end_time')}
            />
          </div>
          <Controller
            name="work_days"
            control={control}
            render={({ field }) => (
              <div className="w-full">
                <label className="mb-2 block text-sm font-semibold text-ink">
                  Hari Kerja
                </label>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((day) => {
                    const selected = field.value.includes(day.value)
                    return (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => {
                          if (selected) {
                            field.onChange(
                              field.value.filter((v) => v !== day.value)
                            )
                          } else {
                            field.onChange([...field.value, day.value].sort())
                          }
                        }}
                        className={`rounded-pill border px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                          selected
                            ? 'border-brand-500 bg-brand-500 text-white'
                            : 'border-black/10 bg-white text-ink/60 hover:border-brand-300 hover:text-brand-600'
                        }`}
                      >
                        {day.label}
                      </button>
                    )
                  })}
                </div>
                {errors.work_days?.message && (
                  <p className="mt-2 pl-2 text-xs font-medium text-red-500">
                    {errors.work_days.message}
                  </p>
                )}
              </div>
            )}
          />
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
              onClick={closeModal}
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="md"
              loading={saveMutation.isPending}
            >
              {editing ? (
                <>
                  <Pencil className="h-4 w-4" />
                  Simpan
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Tambah
                </>
              )}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title="Hapus Jadwal"
      >
        <p className="text-sm font-medium text-ink/60">
          Jadwal yang dihapus tidak dapat dikembalikan. Yakin ingin melanjutkan?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="ghost"
            size="md"
            onClick={() => setRemoving(null)}
          >
            Batal
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={removeMutation.isPending}
            onClick={() => {
              if (removing) removeMutation.mutate(removing)
            }}
            className="!bg-red-500 !shadow-[0_8px_24px_-8px_rgba(239,68,68,0.6)] hover:!bg-red-600"
          >
            <Trash2 className="h-4 w-4" />
            Hapus
          </Button>
        </div>
      </Modal>
    </div>
  )
}
