import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Mail, Lock, ArrowRight, Clock, MapPin } from 'lucide-react'

import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { authApi } from '../../services/api'
import { useAuthStore } from '../../stores/authStore'

const schema = z.object({
  email: z.string().min(1, 'Email wajib diisi').email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

export default function Login() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (payload) => authApi.login(payload),
    onSuccess: (res) => {
      const user = res?.data?.user ?? res?.user
      const token = res?.data?.token ?? res?.token
      if (!user || !token) {
        setServerError('Respons server tidak valid')
        return
      }
      login(user, token)
      navigate('/company/select', { replace: true })
    },
    onError: (err) => {
      const msg =
        err?.response?.data?.message ||
        'Email atau password salah. Silakan coba lagi.'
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
                Kelola absensi <br />
                tim Anda dengan{' '}
                <span className="inline-flex items-center">
                  <span className="rounded-2xl bg-white px-4 py-1 text-brand-500">
                    mudah
                  </span>
                </span>
              </h1>

              <p className="mt-6 max-w-md text-base font-medium text-white/80">
                Sistem absensi berbasis GPS untuk UMKM Indonesia. Pantau kehadiran tim
                secara real-time, kapan saja.
              </p>

              <div className="mt-10 grid grid-cols-2 gap-4">
                <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20">
                    <MapPin className="h-5 w-5" strokeWidth={2.5} />
                  </div>
                  <p className="text-sm font-bold">GPS Tracking</p>
                  <p className="mt-1 text-xs font-medium text-white/70">
                    Validasi lokasi otomatis
                  </p>
                </div>
                <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20">
                    <Clock className="h-5 w-5" strokeWidth={2.5} />
                  </div>
                  <p className="text-sm font-bold">Real-time</p>
                  <p className="mt-1 text-xs font-medium text-white/70">
                    Pantau kehadiran live
                  </p>
                </div>
              </div>
            </div>

            <div />
          </div>
        </section>

        <section className="flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="mb-10 flex items-center gap-2 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-500">
                <Clock className="h-5 w-5 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-ink">
                Ceklog
              </span>
            </div>

            <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-ink lg:text-5xl">
              Masuk ke{' '}
              <span className="text-brand-500">akun</span> Anda
            </h2>
            <p className="mt-3 text-base font-medium text-ink/60">
              Belum punya akun?{' '}
              <Link
                to="/register"
                className="font-bold text-brand-500 underline-offset-4 hover:underline"
              >
                Daftar gratis
              </Link>
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-10 space-y-5">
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
                placeholder="Masukkan password"
                autoComplete="current-password"
                error={errors.password?.message}
                {...register('password')}
              />

              <div className="flex items-center justify-between pt-1">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-black/10 text-brand-500 focus:ring-brand-200"
                  />
                  <span className="text-sm font-medium text-ink/70">
                    Ingat saya
                  </span>
                </label>
                <a
                  href="#"
                  className="text-sm font-bold text-brand-500 hover:underline"
                >
                  Lupa password?
                </a>
              </div>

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
                Masuk Sekarang
                {!mutation.isPending && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            <p className="mt-10 text-center text-xs font-medium text-ink/40">
              Dengan masuk, Anda menyetujui{' '}
              <a href="#" className="font-semibold text-ink/70 hover:underline">
                Syarat & Ketentuan
              </a>{' '}
              kami.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
