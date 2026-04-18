import { useState, useEffect, useRef } from 'react'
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
  Globe,
} from 'lucide-react'
import { MapContainer, TileLayer, Marker, Circle, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useAuthStore } from '../../stores/authStore'
import { companyApi } from '../../services/api'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'

const markerSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40" fill="none">
  <path d="M16 0C7.164 0 0 7.164 0 16c0 10 14.4 23.1 15 23.7.3.2.7.3 1 .3s.7-.1 1-.3c.6-.6 15-13.7 15-23.7C32 7.164 24.836 0 16 0z" fill="#ef4444"/>
  <circle cx="16" cy="16" r="7" fill="white"/>
</svg>`

const markerIcon = new L.DivIcon({
  html: markerSvg,
  className: '',
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  popupAnchor: [0, -40],
})

const DEFAULT_CENTER = [-6.2, 106.816666]
const DEFAULT_ZOOM = 15

const TIMEZONE_LABELS = {
  'Asia/Jakarta': 'WIB',
  'Asia/Pontianak': 'WIB',
  'Asia/Makassar': 'WITA',
  'Asia/Jayapura': 'WIT',
}

const companySchema = z.object({
  name: z.string().min(1, 'Nama wajib diisi').max(150),
  address: z.string().optional().or(z.literal('')),
  latitude: z.string().optional().or(z.literal('')),
  longitude: z.string().optional().or(z.literal('')),
  radius_meter: z.string().optional().or(z.literal('')),
  timezone: z.string().min(1, 'Zona waktu wajib dipilih'),
})

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng)
    },
  })
  return null
}

function RecenterMap({ lat, lng }) {
  const map = useMap()
  const prevRef = useRef(null)
  useEffect(() => {
    if (lat && lng) {
      const key = `${lat},${lng}`
      if (prevRef.current !== key) {
        prevRef.current = key
        map.setView([lat, lng], map.getZoom())
      }
    }
  }, [lat, lng, map])
  return null
}

export default function Company() {
  const queryClient = useQueryClient()
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const setActiveCompany = useAuthStore((s) => s.setActiveCompany)
  const activeMember = useAuthStore((s) => s.activeMember)
  const [editOpen, setEditOpen] = useState(false)
  const [editError, setEditError] = useState('')
  const [mapPos, setMapPos] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: '',
      address: '',
      latitude: '',
      longitude: '',
      radius_meter: '',
      timezone: 'Asia/Makassar',
    },
  })

  const watchLat = watch('latitude')
  const watchLng = watch('longitude')
  const watchRadius = watch('radius_meter')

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
    const lat = activeCompany?.latitude?.toString() || ''
    const lng = activeCompany?.longitude?.toString() || ''
    reset({
      name: activeCompany?.name || '',
      address: activeCompany?.address || '',
      latitude: lat,
      longitude: lng,
      radius_meter: activeCompany?.radius_meter?.toString() || '',
      timezone: activeCompany?.timezone || 'Asia/Makassar',
    })
    setMapPos(
      lat && lng
        ? { lat: Number(lat), lng: Number(lng) }
        : null
    )
    setEditOpen(true)
  }

  const closeEdit = () => {
    setEditOpen(false)
    setEditError('')
    reset()
    setMapPos(null)
  }

  const handleMapClick = (latlng) => {
    const lat = latlng.lat.toFixed(7)
    const lng = latlng.lng.toFixed(7)
    setValue('latitude', lat, { shouldDirty: true })
    setValue('longitude', lng, { shouldDirty: true })
    setMapPos({ lat: Number(lat), lng: Number(lng) })
  }

  const onSubmit = (values) => {
    setEditError('')
    const payload = {
      name: values.name,
      address: values.address || null,
      latitude: values.latitude ? Number(values.latitude) : null,
      longitude: values.longitude ? Number(values.longitude) : null,
      radius_meter: values.radius_meter ? Number(values.radius_meter) : null,
      timezone: values.timezone,
    }
    updateMutation.mutate(payload)
  }

  if (!activeCompany) return null

  const hasLocation =
    activeCompany.latitude != null && activeCompany.longitude != null
  const displayCenter = hasLocation
    ? [Number(activeCompany.latitude), Number(activeCompany.longitude)]
    : DEFAULT_CENTER

  const editMapCenter = mapPos
    ? [mapPos.lat, mapPos.lng]
    : hasLocation
      ? [Number(activeCompany.latitude), Number(activeCompany.longitude)]
      : DEFAULT_CENTER

  const editRadius = Number(watchRadius) || 0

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
            <div className="flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-medium text-ink/60">
                <Globe className="h-3.5 w-3.5" />
                Zona Waktu
              </span>
              <span className="text-sm font-bold text-ink">
                {activeCompany.timezone
                  ? `${TIMEZONE_LABELS[activeCompany.timezone] || activeCompany.timezone} (${activeCompany.timezone})`
                  : '-'}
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

      {hasLocation && (
        <Card className="overflow-hidden p-0">
          <div className="px-3 pt-1.5 pb-2">
            <h3 className="text-lg font-extrabold text-ink">Peta Lokasi</h3>
            <p className="text-sm font-medium text-ink/50">
              {activeCompany.name}
            </p>
          </div>
          <div className="h-80 px-3 pb-3">
            <MapContainer
              center={displayCenter}
              zoom={DEFAULT_ZOOM}
              scrollWheelZoom={false}
              className="h-full w-full"
              style={{ borderRadius: '1rem' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={displayCenter} icon={markerIcon} />
              {activeCompany.radius_meter && (
                <Circle
                  center={displayCenter}
                  radius={Number(activeCompany.radius_meter)}
                  pathOptions={{
                    color: '#0018f9',
                    fillColor: '#0018f9',
                    fillOpacity: 0.1,
                    weight: 2,
                  }}
                />
              )}
            </MapContainer>
          </div>
        </Card>
      )}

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

          <div className="w-full">
            <label className="mb-2 block text-sm font-semibold text-ink">
              Pilih Lokasi
            </label>
            <p className="mb-2 text-xs font-medium text-ink/40">
              Klik pada peta untuk menentukan lokasi kantor
            </p>
            <div className="h-64 overflow-hidden rounded-2xl border border-black/5">
              <MapContainer
                center={editMapCenter}
                zoom={DEFAULT_ZOOM}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapClickHandler onMapClick={handleMapClick} />
                <RecenterMap
                  lat={mapPos?.lat}
                  lng={mapPos?.lng}
                />
                {mapPos && (
                  <>
                    <Marker position={[mapPos.lat, mapPos.lng]} icon={markerIcon} />
                    {editRadius > 0 && (
                      <Circle
                        center={[mapPos.lat, mapPos.lng]}
                        radius={editRadius}
                        pathOptions={{
                          color: '#0018f9',
                          fillColor: '#0018f9',
                          fillOpacity: 0.1,
                          weight: 2,
                        }}
                      />
                    )}
                  </>
                )}
              </MapContainer>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Latitude"
              type="number"
              step="any"
              placeholder="-6.200000"
              error={errors.latitude?.message}
              {...register('latitude', {
                onChange: (e) => {
                  const lat = Number(e.target.value)
                  const lng = Number(watchLng)
                  if (lat && lng) setMapPos({ lat, lng })
                },
              })}
            />
            <Input
              label="Longitude"
              type="number"
              step="any"
              placeholder="106.816666"
              error={errors.longitude?.message}
              {...register('longitude', {
                onChange: (e) => {
                  const lng = Number(e.target.value)
                  const lat = Number(watchLat)
                  if (lat && lng) setMapPos({ lat, lng })
                },
              })}
            />
          </div>
          <Input
            label="Radius (meter)"
            type="number"
            placeholder="100"
            error={errors.radius_meter?.message}
            {...register('radius_meter')}
          />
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
