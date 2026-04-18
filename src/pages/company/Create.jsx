import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import {
  Building2,
  MapPin,
  Crosshair,
  Clock,
  LogOut,
  ArrowRight,
  Loader2,
  Ruler,
  Globe,
} from 'lucide-react'

import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { companyApi, authApi } from '../../services/api'
import { useAuthStore } from '../../stores/authStore'
import { useGeolocation } from '../../hooks/useGeolocation'

const schema = z.object({
  name: z
    .string()
    .min(2, 'Nama perusahaan minimal 2 karakter')
    .max(100, 'Nama perusahaan terlalu panjang'),
  address: z
    .string()
    .min(5, 'Alamat minimal 5 karakter')
    .max(255, 'Alamat terlalu panjang'),
  latitude: z
    .coerce.number({ invalid_type_error: 'Latitude harus angka' })
    .min(-90, 'Latitude tidak valid')
    .max(90, 'Latitude tidak valid'),
  longitude: z
    .coerce.number({ invalid_type_error: 'Longitude harus angka' })
    .min(-180, 'Longitude tidak valid')
    .max(180, 'Longitude tidak valid'),
  radius_meter: z
    .coerce.number({ invalid_type_error: 'Radius harus angka' })
    .int('Radius harus bilangan bulat')
    .min(10, 'Radius minimal 10 meter')
    .max(5000, 'Radius maksimal 5000 meter'),
  timezone: z.string().min(1, 'Zona waktu wajib dipilih'),
})

export default function CompanyCreate() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const setActiveCompany = useAuthStore((s) => s.setActiveCompany)
  const logout = useAuthStore((s) => s.logout)
  const [serverError, setServerError] = useState('')

  const geo = useGeolocation({ autoStart: false })

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { radius_meter: 100, timezone: 'Asia/Makassar' },
  })

  useEffect(() => {
    if (geo.coords) {
      setValue('latitude', Number(geo.coords.latitude.toFixed(6)), {
        shouldValidate: true,
      })
      setValue('longitude', Number(geo.coords.longitude.toFixed(6)), {
        shouldValidate: true,
      })
    }
  }, [geo.coords, setValue])

  const mutation = useMutation({
    mutationFn: (payload) => companyApi.create(payload),
    onSuccess: (res) => {
      const company = res?.data?.company ?? res?.data ?? res?.company
      const member =
        res?.data?.member ??
        res?.member ?? {
          user_id: user?.id,
          company_id: company?.id,
          role: 'admin',
          is_active: true,
        }
      if (!company?.id) {
        setServerError('Respons server tidak valid')
        return
      }
      setActiveCompany(company, member)
      navigate(`/${company.id}/reports`, { replace: true })
    },
    onError: (err) => {
      const data = err?.response?.data
      const fieldErrors = data?.errors
      const firstField = fieldErrors && Object.values(fieldErrors)?.[0]?.[0]
      const msg =
        firstField ||
        data?.message ||
        'Gagal membuat perusahaan. Silakan coba lagi.'
      setServerError(msg)
    },
  })

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch {
      void 0
    }
    logout()
    navigate('/login', { replace: true })
  }

  const onSubmit = (values) => {
    setServerError('')
    mutation.mutate(values)
  }

  return (
    <main className="min-h-screen w-full bg-cream">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6 lg:px-10">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500">
            <Clock className="h-5 w-5 text-white" strokeWidth={2.5} />
          </div>
          <span className="text-lg font-extrabold tracking-tight text-ink">
            Ceklog
          </span>
        </div>

        <div className="flex items-center gap-3">
          {user?.name && (
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-ink/50">Masuk sebagai</p>
              <p className="text-sm font-bold text-ink">{user.name}</p>
            </div>
          )}
          <Button variant="secondary" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Keluar
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-6 pb-20 lg:px-10">
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink lg:text-5xl">
            Buat <span className="text-brand-500">perusahaan</span> baru
          </h1>
          <p className="mt-3 text-base font-medium text-ink/60">
            Daftarkan perusahaan Anda dan tentukan titik kantor untuk validasi
            absensi GPS karyawan.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 rounded-[2rem] bg-white p-6 shadow-[0_4px_32px_-8px_rgba(11,11,20,0.08)] sm:p-10"
        >
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50">
                <Building2 className="h-5 w-5 text-brand-500" strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-ink">
                  Informasi Perusahaan
                </h2>
                <p className="text-sm font-medium text-ink/60">
                  Identitas dan alamat tempat kerja
                </p>
              </div>
            </div>

            <Input
              label="Nama Perusahaan"
              type="text"
              placeholder="PT. Contoh Sejahtera"
              error={errors.name?.message}
              {...register('name')}
            />

            <Textarea
              label="Alamat"
              placeholder="Jl. Merdeka No. 1, Denpasar, Bali"
              rows={3}
              error={errors.address?.message}
              {...register('address')}
            />
          </div>

          <hr className="border-black/5" />

          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50">
                  <MapPin className="h-5 w-5 text-brand-500" strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-ink">
                    Lokasi Kantor
                  </h2>
                  <p className="text-sm font-medium text-ink/60">
                    Koordinat GPS sebagai titik pusat absensi
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={geo.refresh}
                disabled={geo.status === 'loading'}
                className="inline-flex shrink-0 items-center gap-2 rounded-pill border border-brand-100 bg-brand-50 px-4 py-2 text-xs font-bold text-brand-600 transition-colors hover:bg-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {geo.status === 'loading' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Crosshair className="h-4 w-4" strokeWidth={2.5} />
                )}
                {geo.status === 'loading' ? 'Mendeteksi...' : 'Gunakan Lokasi Saya'}
              </button>
            </div>

            {geo.status === 'denied' && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-medium text-amber-700">
                Izin GPS ditolak. Aktifkan izin lokasi pada browser, atau isi
                koordinat secara manual.
              </div>
            )}
            {geo.status === 'error' && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-600">
                {geo.error || 'Gagal mendapatkan lokasi.'}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Latitude"
                type="number"
                step="any"
                placeholder="-8.670458"
                error={errors.latitude?.message}
                {...register('latitude')}
              />
              <Input
                label="Longitude"
                type="number"
                step="any"
                placeholder="115.212629"
                error={errors.longitude?.message}
                {...register('longitude')}
              />
            </div>
          </div>

          <hr className="border-black/5" />

          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50">
                <Ruler className="h-5 w-5 text-brand-500" strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-ink">
                  Radius Absensi
                </h2>
                <p className="text-sm font-medium text-ink/60">
                  Jarak maksimal karyawan dari titik kantor saat absen
                </p>
              </div>
            </div>

            <Input
              label="Radius (meter)"
              type="number"
              step="10"
              min="10"
              max="5000"
              placeholder="100"
              error={errors.radius_meter?.message}
              {...register('radius_meter')}
            />
          </div>

          <hr className="border-black/5" />

          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50">
                <Globe className="h-5 w-5 text-brand-500" strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-ink">
                  Zona Waktu
                </h2>
                <p className="text-sm font-medium text-ink/60">
                  Zona waktu yang digunakan untuk jadwal dan absensi
                </p>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-ink">
                Zona Waktu
              </label>
              <select
                className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm font-medium text-ink outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
                {...register('timezone')}
              >
                <option value="Asia/Jakarta">WIB — Asia/Jakarta</option>
                <option value="Asia/Pontianak">WIB — Asia/Pontianak</option>
                <option value="Asia/Makassar">WITA — Asia/Makassar</option>
                <option value="Asia/Jayapura">WIT — Asia/Jayapura</option>
              </select>
              {errors.timezone?.message && (
                <p className="mt-1.5 text-sm font-medium text-red-500">
                  {errors.timezone.message}
                </p>
              )}
            </div>
          </div>

          {serverError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-600">
              {serverError}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              onClick={() => navigate(-1)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="lg"
              loading={mutation.isPending}
              className="sm:min-w-[220px]"
            >
              Buat Perusahaan
              {!mutation.isPending && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </form>
      </div>
    </main>
  )
}
