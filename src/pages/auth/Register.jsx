import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  Clock,
  ShieldCheck,
  Check,
} from 'lucide-react'

import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { authApi } from '../../services/api'
import { useAuthStore } from '../../stores/authStore'

const schema = z
  .object({
    name: z.string().min(2, 'Nama minimal 2 karakter'),
    email: z.string().min(1, 'Email wajib diisi').email('Format email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    password_confirmation: z.string().min(6, 'Konfirmasi password wajib diisi'),
  })
  .refine((d) => d.password === d.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Konfirmasi password tidak cocok',
  })

const benefits = [
  'Validasi kehadiran berbasis GPS',
  'Multi-perusahaan dalam satu akun',
  'Laporan absensi otomatis bulanan',
  'Gratis untuk tim hingga 10 orang',
]

export default function Register() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (payload) => authApi.register(payload),
    onSuccess: (res) => {
      const user = res?.data?.user ?? res?.user
      const token = res?.data?.token ?? res?.token
      if (user && token) {
        login(user, token)
        navigate('/company/create', { replace: true })
        return
      }
      navigate('/login', { replace: true })
    },
    onError: (err) => {
      const data = err?.response?.data
      const fieldErrors = data?.errors
      const firstField = fieldErrors && Object.values(fieldErrors)?.[0]?.[0]
      const msg =
        firstField ||
        data?.message ||
        'Pendaftaran gagal. Silakan coba lagi.'
      setServerError(msg)
    },
  })

  const onSubmit = (values) => {
    setServerError('')
    mutation.mutate(values)
  }

  return (
    <main className="min-h-screen w-full bg-cream">
      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-8 px-6 py-8 lg:grid-cols-2 lg:gap-12 lg:px-10">

        <section className="hidden lg:block">
          <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[2.5rem] bg-brand-500 p-12 text-white">
            <div className="relative flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white">
                <Clock className="h-5 w-5 text-brand-500" strokeWidth={2.5} />
              </div>
              <span className="text-lg font-extrabold tracking-tight">Ceklog</span>
            </div>

            <div className="relative">
              <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight">
                Buat akun &amp;{' '}
                <span className="inline-flex items-center">
                  <span className="rounded-2xl bg-white px-4 py-1 text-brand-500">
                    mulai
                  </span>
                </span>{' '}
                <br />
                kelola tim Anda
              </h1>

              <p className="mt-6 max-w-md text-base font-medium text-white/80">
                Daftarkan perusahaan Anda dan rasakan kemudahan pengelolaan absensi
                tim secara digital, lengkap dengan validasi lokasi.
              </p>

              <ul className="mt-10 space-y-3">
                {benefits.map((b) => (
                  <li key={b} className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-brand-500">
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span className="text-sm font-semibold text-white/90">{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <ShieldCheck className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <div>
                <p className="text-sm font-bold">Data aman &amp; terenkripsi</p>
                <p className="text-xs font-medium text-white/70">
                  Privasi tim Anda adalah prioritas kami
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex items-center justify-center">
          <div className="w-full max-w-md py-8">
            <div className="mb-10 flex items-center gap-2 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500">
                <Clock className="h-5 w-5 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-ink">
                Ceklog
              </span>
            </div>

            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-ink lg:text-5xl">
              Daftar &amp; mulai{' '}
              <span className="text-brand-500">gratis</span>
            </h2>
            <p className="mt-3 text-base font-medium text-ink/60">
              Sudah punya akun?{' '}
              <Link
                to="/login"
                className="font-bold text-brand-500 underline-offset-4 hover:underline"
              >
                Masuk di sini
              </Link>
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
              <Input
                label="Nama Lengkap"
                type="text"
                icon={User}
                placeholder="Nama Anda"
                autoComplete="name"
                error={errors.name?.message}
                {...register('name')}
              />

              <Input
                label="Email"
                type="email"
                icon={Mail}
                placeholder="nama@perusahaan.com"
                autoComplete="email"
                error={errors.email?.message}
                {...register('email')}
              />

              <Input
                label="Password"
                type="password"
                icon={Lock}
                placeholder="Minimal 6 karakter"
                autoComplete="new-password"
                error={errors.password?.message}
                {...register('password')}
              />

              <Input
                label="Konfirmasi Password"
                type="password"
                icon={Lock}
                placeholder="Ulangi password"
                autoComplete="new-password"
                error={errors.password_confirmation?.message}
                {...register('password_confirmation')}
              />

              <label className="flex cursor-pointer items-start gap-3 pt-1">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 rounded border-black/10 text-brand-500 focus:ring-brand-200"
                />
                <span className="text-sm font-medium text-ink/70">
                  Saya menyetujui{' '}
                  <a href="#" className="font-bold text-brand-500 hover:underline">
                    Syarat &amp; Ketentuan
                  </a>{' '}
                  dan{' '}
                  <a href="#" className="font-bold text-brand-500 hover:underline">
                    Kebijakan Privasi
                  </a>{' '}
                  Ceklog.
                </span>
              </label>

              {serverError && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-600">
                  {serverError}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                loading={mutation.isPending}
                className="w-full"
              >
                Daftar Sekarang
                {!mutation.isPending && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>
          </div>
        </section>
      </div>
    </main>
  )
}
