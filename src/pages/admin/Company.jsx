import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Building2,
  MapPin,
  Pencil,
  Navigation,
  Ruler,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { companyApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'

const companySchema = z.object({
  name: z.string().min(1, 'Nama wajib diisi').max(150),
  address: z.string().optional().or(z.literal('')),
  latitude: z.string().optional().or(z.literal('')),
  longitude: z.string().optional().or(z.literal('')),
  radius_meter: z.string().optional().or(z.literal('')),
})

export default function Company() {
  const queryClient = useQueryClient()
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const setActiveCompany = useAuthStore((s) => s.setActiveCompany)
  const activeMember = useAuthStore((s) => s.activeMember)
  const [editOpen, setEditOpen] = useState(false)
  const [editError, setEditError] = useState('')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: '',
      address: '',
      latitude: '',
      longitude: '',
      radius_meter: '',
    },
  })

  const updateMutation = useMutation({
    mutationFn: (payload) => companyApi.update(activeCompany.id, payload),
    onSuccess: (res) => {
      const updated = res?.data || res
      if (updated?.id) {
        setActiveCompany(updated, activeMember)
      }
      queryClient.invalidateQueries({ queryKey: ['my-companies'] })
      setEditOpen(false)
      setEditError('')
    },
    onError: (err) => {
      const data = err?.response?.data
      const fieldErr = data?.errors && Object.values(data.errors)?.[0]?.[0]
      setEditError(fieldErr || data?.message || 'Gagal menyimpan perubahan.')
    },
  })

  const openEdit = () => {
    setEditError('')
    reset({
      name: activeCompany?.name || '',
      address: activeCompany?.address || '',
      latitude: activeCompany?.latitude?.toString() || '',
      longitude: activeCompany?.longitude?.toString() || '',
      radius_meter: activeCompany?.radius_meter?.toString() || '',
    })
    setEditOpen(true)
  }

  const closeEdit = () => {
    setEditOpen(false)
    setEditError('')
    reset()
  }

  const onSubmit = (values) => {
    setEditError('')
    const payload = {
      name: values.name,
      address: values.address || null,
      latitude: values.latitude ? Number(values.latitude) : null,
      longitude: values.longitude ? Number(values.longitude) : null,
      radius_meter: values.radius_meter ? Number(values.radius_meter) : null,
    }
    updateMutation.mutate(payload)
  }

  if (!activeCompany) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            Perusahaan
          </h1>
          <p className="mt-1 text-sm font-medium text-ink/50">
            Informasi dan pengaturan perusahaan
          </p>
        </div>
        <Button size="md" onClick={openEdit}>
          <Pencil className="h-4 w-4" />
          Edit
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50">
              <Building2 className="h-5 w-5 text-brand-500" strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-extrabold text-ink">Informasi Umum</h3>
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
              <span className="text-sm font-medium text-ink/60">Nama</span>
              <span className="text-sm font-bold text-ink">
                {activeCompany.name}
              </span>
            </div>
            <div className="flex items-start justify-between rounded-2xl bg-cream px-4 py-3">
              <span className="shrink-0 text-sm font-medium text-ink/60">Alamat</span>
              <span className="text-right text-sm font-bold text-ink max-w-[60%]">
                {activeCompany.address || '-'}
              </span>
            </div>
            {activeCompany.code && (
              <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
                <span className="text-sm font-medium text-ink/60">Kode Perusahaan</span>
                <span className="font-mono text-sm font-bold text-brand-500">
                  {activeCompany.code}
                </span>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50">
              <MapPin className="h-5 w-5 text-brand-500" strokeWidth={2.5} />
            </div>
            <h3 className="text-lg font-extrabold text-ink">Lokasi & Radius</h3>
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-medium text-ink/60">
                <Navigation className="h-3.5 w-3.5" />
                Latitude
              </span>
              <span className="text-sm font-bold text-ink">
                {activeCompany.latitude ?? '-'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-medium text-ink/60">
                <Navigation className="h-3.5 w-3.5 rotate-90" />
                Longitude
              </span>
              <span className="text-sm font-bold text-ink">
                {activeCompany.longitude ?? '-'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-medium text-ink/60">
                <Ruler className="h-3.5 w-3.5" />
                Radius Absensi
              </span>
              <span className="text-sm font-bold text-ink">
                {activeCompany.radius_meter != null
                  ? `${activeCompany.radius_meter}m`
                  : '-'}
              </span>
            </div>
          </div>
        </Card>
      </div>

      <Modal
        open={editOpen}
        onClose={closeEdit}
        title="Edit Perusahaan"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Nama Perusahaan"
            placeholder="Nama perusahaan"
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Alamat"
            placeholder="Alamat kantor"
            error={errors.address?.message}
            {...register('address')}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Latitude"
              type="number"
              step="any"
              placeholder="-6.200000"
              error={errors.latitude?.message}
              {...register('latitude')}
            />
            <Input
              label="Longitude"
              type="number"
              step="any"
              placeholder="106.816666"
              error={errors.longitude?.message}
              {...register('longitude')}
            />
          </div>
          <Input
            label="Radius (meter)"
            type="number"
            placeholder="100"
            error={errors.radius_meter?.message}
            {...register('radius_meter')}
          />
          {editError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-600">
              {editError}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={closeEdit}
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="md"
              loading={updateMutation.isPending}
            >
              <Pencil className="h-4 w-4" />
              Simpan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
