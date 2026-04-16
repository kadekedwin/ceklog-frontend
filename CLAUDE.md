# Ceklog — Frontend (React 19)

## Project Overview

Ceklog is a web-based employee attendance system for small-to-medium businesses (UMKM) in Indonesia. This is the **frontend repository** — a React 19 SPA that consumes the Laravel 13 REST API.

The system has two roles: **Admin** (full access) and **Karyawan** (attendance only). Attendance uses GPS geolocation to verify the employee is physically within the workplace radius before allowing check-in or check-out.

**Backend API base URL:** `http://localhost:8000/api`

---

## Tech Stack

| | |
|--|--|
| Framework | React 19 + Vite 6 |
| Language | JavaScript (JSX) |
| Styling | Tailwind CSS v4 |
| HTTP Client | Axios |
| State Management | Zustand |
| Routing | React Router v7 |
| Server State | TanStack Query v5 |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Table | TanStack Table v8 |
| Icons | Lucide React |

---

## Project Structure

```
ceklog-frontend/
├── src/
│   ├── pages/
│   │   ├── auth/
│   │   │   └── Login.jsx
│   │   ├── admin/
│   │   │   ├── Dashboard.jsx          # Stats, charts, today's attendance table
│   │   │   ├── Karyawan.jsx           # Employee list + CRUD
│   │   │   ├── Laporan.jsx            # Attendance report + export
│   │   │   ├── Izin.jsx               # Leave approval management
│   │   │   └── Pengaturan.jsx         # Location, shift, holiday config
│   │   └── karyawan/
│   │       ├── Absen.jsx              # Check-in/out with GPS indicator
│   │       ├── Riwayat.jsx            # Personal attendance history
│   │       └── PengajuanIzin.jsx      # Submit leave request
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── Table.jsx
│   │   ├── layout/
│   │   │   ├── AdminLayout.jsx        # Sidebar + header for admin
│   │   │   └── KaryawanLayout.jsx     # Simple header for karyawan
│   │   ├── LocationIndicator.jsx      # GPS status + radius visual circle
│   │   └── ProtectedRoute.jsx         # Role-based route guard
│   ├── hooks/
│   │   ├── useGeolocation.js          # Browser GPS wrapper hook
│   │   └── useAuth.js                 # Auth state helpers
│   ├── services/
│   │   └── api.js                     # Axios instance + interceptors
│   ├── stores/
│   │   └── authStore.js               # Zustand: user, token, role
│   ├── utils/
│   │   ├── distance.js                # Haversine formula (client-side preview)
│   │   └── format.js                  # Date, time, number formatters
│   ├── App.jsx
│   └── main.jsx
├── public/
├── index.html
├── vite.config.js
├── tailwind.config.js
└── .env
```

---

## Routing Structure

```
/login                          → Login.jsx (public)

/admin                          → AdminLayout (role: admin only)
  /admin/dashboard              → Dashboard.jsx
  /admin/karyawan               → Karyawan.jsx
  /admin/laporan                → Laporan.jsx
  /admin/izin                   → Izin.jsx
  /admin/pengaturan             → Pengaturan.jsx

/absen                          → KaryawanLayout (role: karyawan only)
  /absen                        → Absen.jsx
  /absen/riwayat                → Riwayat.jsx
  /absen/izin                   → PengajuanIzin.jsx
```

After login, redirect based on role:
- `admin` → `/admin/dashboard`
- `karyawan` → `/absen`

---

## Auth Store — authStore.js (Zustand)

```js
{
  user: null,        // { id, name, email, role, jabatan }
  token: null,       // Sanctum token string
  isAuth: false,

  login: (userData, token) => void,
  logout: () => void,
}
```

Token is persisted in `localStorage` and sent on every request via Axios interceptor.

---

## API Service — api.js

```js
// Base Axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // http://localhost:8000/api
  headers: { 'Accept': 'application/json' }
})

// Request interceptor — attach token
api.interceptors.request.use(config => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor — handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)
```

---

## Geolocation Hook — useGeolocation.js

```js
// Returns:
{
  coords,        // { latitude, longitude } or null
  status,        // 'idle' | 'loading' | 'granted' | 'denied' | 'error'
  jarak,         // distance in meters from lokasi_kerja (calculated client-side)
  dalamRadius,   // boolean — true if within radius
  refresh,       // function — re-request GPS position
}
```

Client-side distance is calculated using the Haversine formula for UI feedback only. The backend independently validates coordinates on check-in/check-out.

---

## LocationIndicator Component

Displayed on the Absen page. Shows:
- GPS status icon (green check / red x / spinner)
- "Lokasi Terdeteksi" or "Di Luar Jangkauan" badge
- Distance text: "Anda berada dalam radius 47m dari lokasi kerja"
- Simple SVG circle visual: employee dot inside/outside the radius ring

---

## Attendance Status Badge Colors

| Status | Color |
|--------|-------|
| hadir | Green |
| terlambat | Yellow/Amber |
| izin | Blue |
| sakit | Purple |
| absen | Red |

---

## Admin Dashboard — Dashboard.jsx

Contains:
- 4 stat cards: Hadir, Terlambat, Izin/Sakit, Belum Absen
- Bar chart (Recharts): attendance trend for current week (Mon–Fri)
- Location config card: map placeholder + radius info + "Ubah Lokasi" button
- Table: today's attendance list with columns: Nama, Jabatan, Jam Masuk, Jarak Saat Absen, Status

---

## Karyawan Absen Page — Absen.jsx

Contains:
- Employee identity card: name, jabatan, today's date
- LocationIndicator component (GPS status + radius visual)
- Check-in button (green, active if dalamRadius = true)
- Check-out button (red, active if already checked in today)
- Both buttons disabled if outside radius or GPS denied
- Attendance info: "Jam Masuk: 08.00 WITA · Toleransi: 08.15 WITA"
- Last 5 days history list: date, status badge, jam masuk, jam pulang, jarak

---

## Forms

All forms use **React Hook Form** with **Zod** schema validation.

Key forms:
- `LoginForm` — email, password
- `KaryawanForm` — name, email, password, jabatan, shift_id, role
- `IzinForm` — tanggal_mulai, tanggal_selesai, jenis, alasan
- `ShiftForm` — nama_shift, jam_masuk, jam_pulang, toleransi_menit
- `LokasiForm` — nama, latitude, longitude, radius_meter
- `HariLiburForm` — tanggal, keterangan

---

## Date & Time Formatting — utils/format.js

All display times use **Asia/Makassar (WITA, UTC+8)** timezone.

```js
formatTanggal('2026-04-15')         // → "Rabu, 15 April 2026"
formatJam('08:05:00')               // → "08.05 WITA"
formatJarak(47)                      // → "47m"
formatStatus('terlambat')            // → "Terlambat"
```

---

## Key Business Rules (Frontend)

1. **GPS required** — check-in/out buttons are always disabled if GPS permission is denied.
2. **Radius required** — check-in/out buttons are disabled if `dalamRadius === false`.
3. **Check-out requires check-in** — check-out button only shown/enabled after today's check-in exists.
4. **Admin cannot access /absen** — ProtectedRoute redirects admin away from karyawan pages.
5. **Karyawan cannot access /admin** — ProtectedRoute redirects karyawan away from admin pages.
6. **Backend validation is authoritative** — client-side GPS check is UI feedback only; always handle backend rejection gracefully.

---

## Environment Variables

```env
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=Ceklog
```

---

## Notes

- All times displayed in **WITA (UTC+8)** regardless of user's local timezone.
- Distance unit: always **meters** in API responses and UI display.
- Use `TanStack Query` for all API calls — no raw `useEffect` for data fetching.
- Keep geolocation logic inside `useGeolocation.js` hook — do not call `navigator.geolocation` directly in components.
- `ProtectedRoute.jsx` reads role from Zustand store — never from localStorage directly.