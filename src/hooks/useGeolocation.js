import { useCallback, useEffect, useState } from 'react'
import { useAuthStore } from '../stores/authStore'
import { hitungJarak } from '../utils/distance'

export function useGeolocation({ autoStart = true } = {}) {
  const activeCompany = useAuthStore((s) => s.activeCompany)
  const [coords, setCoords] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)

  const refresh = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('error')
      setError('Browser tidak mendukung GPS')
      return
    }
    setStatus('loading')
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        })
        setStatus('granted')
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied')
          setError('Izin lokasi ditolak')
        } else {
          setStatus('error')
          setError('Gagal mendapatkan lokasi')
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }, [])

  useEffect(() => {
    if (autoStart) refresh()
  }, [autoStart, refresh])

  let jarak = null
  let dalamRadius = false
  if (
    coords &&
    activeCompany?.latitude != null &&
    activeCompany?.longitude != null
  ) {
    jarak = Math.round(
      hitungJarak(
        coords.latitude,
        coords.longitude,
        Number(activeCompany.latitude),
        Number(activeCompany.longitude)
      )
    )
    dalamRadius = jarak <= Number(activeCompany.radius_meter || 0)
  }

  return { coords, status, error, jarak, dalamRadius, refresh }
}
