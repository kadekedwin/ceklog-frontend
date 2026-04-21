import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  UserPlus,
  Shield,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Loader2,
  Users,
} from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import { memberApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Table, Thead, Tbody, Tr, Th, Td } from '../../components/ui/Table'
import { Modal } from '../../components/ui/Modal'

const inviteSchema = z.object({
  email: z.string().email('Email tidak valid'),
  role: z.enum(['admin', 'employee'], {
    required_error: 'Pilih role',
  }),
})

function extractList(data) {
  if (!data) return []
  if (Array.isArray(data)) return data
  if (Array.isArray(data.data)) return data.data
  if (Array.isArray(data.members)) return data.members
  return []
}

export default function Members() {
  const queryClient = useQueryClient()
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const activeMember = useAuthStore((s) => s.activeMember)
  const companyId = activeCompany?.id
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteError, setInviteError] = useState('')
  const [removing, setRemoving] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['members', companyId],
    queryFn: () => memberApi.list(companyId),
    enabled: !!companyId,
  })

  const members = extractList(data)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: '', role: 'employee' },
  })

  const inviteMutation = useMutation({
    mutationFn: (payload) => memberApi.invite(companyId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members', companyId] })
      setInviteOpen(false)
      setInviteError('')
      reset()
    },
    onError: (err) => {
      const data = err?.response?.data
      const fieldErr = data?.errors && Object.values(data.errors)?.[0]?.[0]
      setInviteError(fieldErr || data?.message || 'Gagal mengundang anggota.')
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ memberId, payload }) =>
      memberApi.update(companyId, memberId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members', companyId] })
    },
  })

  const removeMutation = useMutation({
    mutationFn: (memberId) => memberApi.remove(companyId, memberId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['members', companyId] })
      setRemoving(null)
    },
  })

  const onInvite = (values) => {
    setInviteError('')
    inviteMutation.mutate(values)
  }

  const handleToggleRole = (member) => {
    const newRole = member.role === 'admin' ? 'employee' : 'admin'
    updateMutation.mutate({
      memberId: member.id,
      payload: { role: newRole },
    })
  }

  const handleToggleActive = (member) => {
    updateMutation.mutate({
      memberId: member.id,
      payload: { is_active: !member.is_active },
    })
  }

  const handleRemove = (member) => {
    setRemoving(member.id)
  }

  const confirmRemove = () => {
    if (removing) removeMutation.mutate(removing)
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
            Anggota
          </h1>
          <p className="mt-1 text-sm font-medium text-ink/50">
            {members.length} anggota · {activeCompany?.name}
          </p>
        </div>
        <Button size="md" onClick={() => setInviteOpen(true)}>
          <UserPlus className="h-4 w-4" />
          Undang
        </Button>
      </div>

      {members.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50">
            <Users className="h-6 w-6 text-brand-500" strokeWidth={2.5} />
          </div>
          <h2 className="text-xl font-extrabold text-ink">
            Belum ada anggota
          </h2>
          <p className="mt-2 text-sm font-medium text-ink/50">
            Undang anggota untuk mulai mengelola absensi.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden p-0">
          <Table>
            <Thead>
              <Th>Nama</Th>
              <Th>Email</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th className="text-right">Aksi</Th>
            </Thead>
            <Tbody>
              {members.map((m) => {
                const name =
                  m.user?.name || m.name || '-'
                const email =
                  m.user?.email || m.email || '-'
                const role = m.role ?? m.pivot?.role ?? 'employee'
                const isActive =
                  m.is_active ?? m.pivot?.is_active ?? true
                const isSelf = m.id === activeMember?.id || m.user_id === activeMember?.user_id || m.user?.id === activeMember?.user_id

                return (
                  <Tr key={m.id}>
                    <Td className="font-bold text-ink">
                      {name}
                      {isSelf && <span className="ml-1.5 text-xs font-medium text-ink/30">(Anda)</span>}
                    </Td>
                    <Td>{email}</Td>
                    <Td>
                      <Badge
                        variant={role === 'admin' ? 'blue' : 'gray'}
                      >
                        {role === 'admin' ? (
                          <ShieldCheck className="h-3 w-3" />
                        ) : (
                          <Shield className="h-3 w-3" />
                        )}
                        {role === 'admin' ? 'Admin' : 'Karyawan'}
                      </Badge>
                    </Td>
                    <Td>
                      <Badge variant={isActive ? 'green' : 'red'}>
                        {isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </Td>
                    <Td>
                      {isSelf ? null : (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleToggleRole(m)}
                            disabled={updateMutation.isPending}
                            title={
                              role === 'admin'
                                ? 'Ubah ke Karyawan'
                                : 'Ubah ke Admin'
                            }
                            className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-brand-50 hover:text-brand-600"
                          >
                            {role === 'admin' ? (
                              <Shield className="h-4 w-4" />
                            ) : (
                              <ShieldCheck className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleToggleActive(m)}
                            disabled={updateMutation.isPending}
                            title={
                              isActive ? 'Nonaktifkan' : 'Aktifkan'
                            }
                            className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-amber-50 hover:text-amber-600"
                          >
                            {isActive ? (
                              <ToggleRight className="h-4 w-4" />
                            ) : (
                              <ToggleLeft className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            onClick={() => handleRemove(m)}
                            disabled={removeMutation.isPending}
                            title="Hapus anggota"
                            className="rounded-xl p-2 text-ink/40 transition-colors hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </Td>
                  </Tr>
                )
              })}
            </Tbody>
          </Table>
        </Card>
      )}

      <Modal
        open={inviteOpen}
        onClose={() => {
          setInviteOpen(false)
          setInviteError('')
          reset()
        }}
        title="Undang Anggota"
      >
        <form onSubmit={handleSubmit(onInvite)} className="space-y-5">
          <Input
            label="Email"
            type="email"
            placeholder="nama@email.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <div className="w-full">
            <label className="mb-2 block text-sm font-semibold text-ink">
              Role
            </label>
            <select
              {...register('role')}
              className="h-14 w-full appearance-none rounded-pill border border-black/5 bg-white px-6 text-sm font-medium text-ink transition-all duration-200 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            >
              <option value="employee">Karyawan</option>
              <option value="admin">Admin</option>
            </select>
            {errors.role?.message && (
              <p className="mt-2 pl-2 text-xs font-medium text-red-500">
                {errors.role.message}
              </p>
            )}
          </div>
          {inviteError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-medium text-red-600">
              {inviteError}
            </div>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={() => {
                setInviteOpen(false)
                setInviteError('')
                reset()
              }}
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="md"
              loading={inviteMutation.isPending}
            >
              <UserPlus className="h-4 w-4" />
              Undang
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title="Hapus Anggota"
      >
        <p className="text-sm font-medium text-ink/60">
          Anggota yang dihapus tidak akan bisa mengakses perusahaan ini lagi.
          Yakin ingin melanjutkan?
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
            onClick={confirmRemove}
            className="!bg-red-500 hover:!bg-red-600"
          >
            <Trash2 className="h-4 w-4" />
            Hapus
          </Button>
        </div>
      </Modal>
    </div>
  )
}
