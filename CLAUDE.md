# Ceklog — Frontend (React 19)

## Project Overview

Ceklog is a **multi-tenant** web-based employee attendance system for small-to-medium businesses (UMKM) in Indonesia. This is the **frontend repository** — a React 19 SPA that consumes the Laravel 13 REST API.

One user account can belong to multiple companies with different roles per company. The active company context is stored in the auth store and used on every API call. Role (`admin`/`employee`) is resolved from the active membership, not from the token.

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
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── company/
│   │   │   ├── Create.jsx             # Create new company
│   │   │   └── Select.jsx             # Select active company after login
│   │   ├── admin/
│   │   │   ├── Dashboard.jsx          # Stats, chart, today attendance table
│   │   │   ├── Members.jsx            # Member list + invite + role management
│   │   │   ├── Schedules.jsx          # Work schedule CRUD
│   │   │   ├── Attendance.jsx         # All attendance records + manual correction
│   │   │   ├── Leaves.jsx             # Leave approval management
│   │   │   └── Reports.jsx            # Summary + export
│   │   └── employee/
│   │       ├── Absen.jsx              # Check-in/out with GPS indicator
│   │       ├── Riwayat.jsx            # Own attendance history
│   │       └── Izin.jsx               # Submit + track own leave requests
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
│   │   │   └── EmployeeLayout.jsx     # Simple header for employee
│   │   ├── CompanySelector.jsx        # Dropdown to switch active company
│   │   ├── LocationIndicator.jsx      # GPS status + radius visual circle
│   │   └── ProtectedRoute.jsx         # Auth + role-based route guard
│   ├── hooks/
│   │   ├── useGeolocation.js          # Browser GPS wrapper hook
│   │   └── useAuth.js                 # Auth state helpers
│   ├── services/
│   │   └── api.js                     # Axios instance + interceptors
│   ├── stores/
│   │   └── authStore.js               # Zustand: user, token, activeCompany, activeMember
│   ├── utils/
│   │   ├── distance.js                # Haversine (client-side preview only)
│   │   └── format.js                  # Date, time, number formatters (WITA)
│   ├── App.jsx
│   └── main.jsx
├── public/
├── index.html
├── vite.config.js
├── tailwind.config.js
└── .env
```

---

## Auth Store — authStore.js (Zustand)

```js
{
  // Persisted in localStorage
  user: null,           // { id, name, email }
  token: null,          // Sanctum token string

  // Active company context — set after company selection
  activeCompany: null,  // { id, name, address, latitude, longitude, radius_meter }
  activeMember: null,   // { id, user_id, company_id, role, is_active }

  // Derived
  isAuth: false,
  isAdmin: false,       // activeMember?.role === 'admin'

  // Actions
  login: (user, token) => void,
  logout: () => void,
  setActiveCompany: (company, member) => void,
  clearCompany: () => void,
}
```

`user` and `token` are persisted in `localStorage`. `activeCompany` and `activeMember` are session-only (cleared on logout).

---

## Post-Login Flow

```
Login
  ↓
GET /auth/me → load user profile
  ↓
GET /companies → list user's companies (memberships)
  ↓
  ├── No companies → redirect to /company/create
  ├── One company  → auto-select, redirect based on role
  └── Multiple     → redirect to /company/select (picker screen)
        ↓
     User picks company → setActiveCompany(company, member)
        ↓
     role === 'admin'    → /admin/dashboard
     role === 'employee' → /absen
```

---

## Routing Structure

```
/login                            → Login.jsx (public)
/register                         → Register.jsx (public)

/company/create                   → Create.jsx (auth required, no company context needed)
/company/select                   → Select.jsx (auth required, no company context needed)

/admin/*                          → AdminLayout (requires: auth + activeCompany + role === admin)
  /admin/dashboard
  /admin/members
  /admin/schedules
  /admin/attendance
  /admin/leaves
  /admin/reports

/absen/*                          → EmployeeLayout (requires: auth + activeCompany + role === employee)
  /absen
  /absen/riwayat
  /absen/izin
```

---

## API Service — api.js

```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // http://localhost:8000/api
  headers: { 'Accept': 'application/json' }
})

// Attach token on every request
api.interceptors.request.use(config => {
  const { token } = useAuthStore.getState()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 — token expired or invalid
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

All API calls include the company ID from `activeCompany.id` in the URL path — never rely on the token to identify which company is being accessed.

---

## Geolocation Hook — useGeolocation.js

```js
// Returns:
{
  coords,        // { latitude, longitude } | null
  status,        // 'idle' | 'loading' | 'granted' | 'denied' | 'error'
  jarak,         // distance in meters from activeCompany coords (client-side preview)
  dalamRadius,   // boolean — true if within activeCompany.radius_meter
  refresh,       // fn — re-request GPS position
}
```

Client-side distance is calculated using Haversine against `activeCompany.latitude/longitude/radius_meter` for UI feedback only. The backend independently validates coordinates on every check-in/check-out request.

---

## LocationIndicator Component

Displayed on the employee Absen page:
- Spinner while GPS is loading
- Green badge "Lokasi Terdeteksi" + distance text if within radius
- Red badge "Di Luar Jangkauan" + distance text if outside radius
- Red badge "GPS Tidak Aktif" if permission denied
- Simple SVG visual: employee dot (blue) inside/outside the radius ring (green/red circle)

---

## CompanySelector Component

Displayed in the layout header. Allows switching between companies the user belongs to. On selection, calls `setActiveCompany(company, member)` and redirects based on new role.

---

## Attendance Status Badge Colors

| Status | Color | Label |
|--------|-------|-------|
| present | Green | Hadir |
| late | Amber | Terlambat |
| absent | Red | Absen |
| leave | Blue | Izin |

---

## Leave Request Status Badge Colors

| Status | Color | Label |
|--------|-------|-------|
| pending | Yellow | Menunggu |
| approved | Green | Disetujui |
| rejected | Red | Ditolak |

---

## Admin Pages

### Dashboard.jsx
- 4 stat cards: Hadir, Terlambat, Izin, Belum Absen
- Bar chart (Recharts): attendance trend current week Mon–Fri
- Company GPS info card: coordinates + radius + "Edit Lokasi" button
- Table: today's attendance — columns: Nama, Jam Masuk, Jam Keluar, Status, Lokasi Valid

### Members.jsx
- Table: all members — columns: Nama, Email, Role, Status, Bergabung
- Invite member button (modal: input email + role)
- Per-row actions: change role, activate/deactivate, remove

### Schedules.jsx
- Table: all schedules — columns: Nama Jadwal, Jam Masuk, Jam Keluar, Hari Kerja
- Create/edit schedule modal
- `work_days` displayed as day name pills (Sen, Sel, Rab, etc.)

### Attendance.jsx
- Filterable table: date range + member filter
- Columns: Nama, Tanggal, Jam Masuk, Jam Keluar, Status, Lokasi Valid, Catatan
- Manual correction button per row (modal: update status + note)

### Leaves.jsx
- Tab: Pending | Semua
- Columns: Nama, Tanggal Mulai, Tanggal Selesai, Alasan, Status
- Per-row actions: Approve, Reject

### Reports.jsx
- Month/year filter
- Summary stats: total present, late, absent, leave per employee
- Export button: CSV/Excel

---

## Employee Pages

### Absen.jsx
- Employee name, jabatan (from activeMember), today's date
- `LocationIndicator` component
- Check-in button (green) — disabled if outside radius or GPS denied
- Check-out button (red) — disabled if not yet checked in today
- Schedule info: "Jam Masuk: 08.00 · Jam Pulang: 17.00"
- Last 7 days attendance history list

### Riwayat.jsx
- Month filter
- List/table: Tanggal, Jam Masuk, Jam Keluar, Status badge, Catatan

### Izin.jsx
- Submit form: tanggal mulai, tanggal selesai, alasan (React Hook Form + Zod)
- Own leave history table: Tanggal, Status badge, Alasan
- Cancel button for pending requests

---

## Forms & Validation

All forms use **React Hook Form** with **Zod** schema validation.

| Form | Fields |
|------|--------|
| LoginForm | email, password |
| RegisterForm | name, email, password, password_confirmation |
| CompanyForm | name, address, latitude, longitude, radius_meter |
| InviteMemberForm | email, role |
| ScheduleForm | name, start_time, end_time, work_days (checkboxes) |
| LeaveForm | start_date, end_date, reason |
| AttendanceCorrectionForm | status, note |

---

## ProtectedRoute.jsx

```jsx
// Usage in App.jsx
<ProtectedRoute requireAuth>             // auth only
<ProtectedRoute requireAuth requireCompany requireRole="admin">   // admin
<ProtectedRoute requireAuth requireCompany requireRole="employee"> // employee

// Logic
if (requireAuth && !isAuth)       → redirect /login
if (requireCompany && !activeCompany) → redirect /company/select
if (requireRole && activeMember?.role !== requireRole) → redirect based on actual role
```

---

## Date & Time — utils/format.js

All display times use **Asia/Makassar (WITA, UTC+8)**.

```js
formatTanggal('2026-04-15')          // → "Rabu, 15 April 2026"
formatJam('2026-04-15T08:05:00Z')    // → "08.05 WITA"
formatJarak(47)                       // → "47m"
formatStatus('late')                  // → "Terlambat"
formatWorkDays('1,2,3,4,5')          // → "Sen – Jum"
```

---

## Key Business Rules (Frontend)

1. **GPS required** — check-in/out buttons always disabled if GPS permission denied.
2. **Radius required** — check-in/out buttons disabled if `dalamRadius === false`.
3. **Check-out requires check-in** — check-out button only enabled after today's check-in exists.
4. **Company context required** — all admin and employee pages require `activeCompany` to be set. If missing, redirect to `/company/select`.
5. **Role enforcement** — `ProtectedRoute` redirects based on `activeMember.role`. Admin cannot access `/absen`; employee cannot access `/admin/*`.
6. **Backend is authoritative** — client-side GPS check is UI feedback only. Always handle backend 4xx rejection gracefully with user-friendly error messages.
7. **Company switch** — switching active company via `CompanySelector` clears current route state and redirects to the correct home for the new role.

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
- Use `TanStack Query` for all data fetching — no raw `useEffect` for API calls.
- Keep geolocation logic inside `useGeolocation.js` — never call `navigator.geolocation` directly in components.
- `ProtectedRoute` reads role from `activeMember` in Zustand store — never from `localStorage` directly.
- Company ID for API calls always comes from `activeCompany.id` in the store — never hardcoded or from URL params.