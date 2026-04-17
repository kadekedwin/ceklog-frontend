const WITA = 'Asia/Makassar'

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
const HARI_PENDEK = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

export function formatTanggal(dateStr) {
  const d = new Date(dateStr)
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`
}

export function formatTanggalPendek(dateStr) {
  const d = new Date(dateStr)
  return `${d.getDate()} ${BULAN[d.getMonth()].slice(0, 3)}`
}

export function formatJam(dateStr) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: WITA,
    hour12: false,
  }).replace(':', '.') + ' WITA'
}

export function formatJamPendek(dateStr) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: WITA,
    hour12: false,
  }).replace(':', '.')
}

export function formatJarak(meters) {
  if (meters == null) return '-'
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)}km`
  return `${Math.round(meters)}m`
}

const STATUS_LABEL = {
  present: 'Hadir',
  late: 'Terlambat',
  absent: 'Absen',
  leave: 'Izin',
}

export function formatStatus(status) {
  return STATUS_LABEL[status] || status
}

const LEAVE_STATUS_LABEL = {
  pending: 'Menunggu',
  approved: 'Disetujui',
  rejected: 'Ditolak',
}

export function formatLeaveStatus(status) {
  return LEAVE_STATUS_LABEL[status] || status
}

export function formatWorkDays(workDays) {
  if (!workDays) return '-'
  const days = String(workDays).split(',').map(Number)
  if (days.length === 0) return '-'
  const labels = days.map((d) => HARI_PENDEK[d] || d)
  if (days.length >= 5) {
    const sorted = [...days].sort((a, b) => a - b)
    const first = HARI_PENDEK[sorted[0]]
    const last = HARI_PENDEK[sorted[sorted.length - 1]]
    return `${first} – ${last}`
  }
  return labels.join(', ')
}

export function hariIni() {
  return new Date().toLocaleDateString('en-CA', { timeZone: WITA })
}

export function hariDalamMinggu() {
  const today = new Date()
  const day = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((day + 6) % 7))
  const days = []
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    days.push(d.toLocaleDateString('en-CA', { timeZone: WITA }))
  }
  return days
}
