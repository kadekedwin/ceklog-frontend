# Ceklog — Frontend (React 19)

## Project Overview

Ceklog is a **multi-tenant** web-based employee attendance system for small-to-medium businesses (UMKM) in Indonesia. This is the **frontend repository** — a React 19 SPA that consumes the Laravel 13 REST API.

One user account can belong to multiple companies with different roles per company. The active company context is determined by the URL (`/:companyId/...`) and stored in the auth store. Role (`admin`/`employee`) is resolved from the user's membership in the active company.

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
│   │   ├── Home.jsx                   # Main page: company list, join company
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── company/
│   │   │   └── Create.jsx             # Create new company
│   │   ├── admin/
│   │   │   ├── Reports.jsx            # Summary + export (default admin page)
│   │   │   ├── Attendance.jsx         # All attendance records + manual correction
│   │   │   ├── Leaves.jsx             # Leave approval management
│   │   │   ├── Schedules.jsx          # Work schedule CRUD + tolerance settings
│   │   │   ├── Members.jsx            # Member list + invite + role management
│   │   │   └── Company.jsx            # Company info + GPS location (map) + edit
│   │   └── employee/
│   │       ├── Absen.jsx              # Check-in/out with GPS + time window indicator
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
│   │   │   ├── AdminLayout.jsx        # Sidebar + header for admin pages
│   │   │   └── EmployeeLayout.jsx     # Top nav header for employee pages
│   │   ├── CompanyGuard.jsx           # Resolves company from URL, sets activeCompany
│   │   ├── CompanyIndex.jsx           # Redirects /:companyId to role-based default page
│   │   ├── CompanySelector.jsx        # Dropdown to switch active company
│   │   ├── LocationIndicator.jsx      # GPS status + radius visual circle
│   │   └── PublicRoute.jsx            # Redirects authenticated users to /
│   ├── hooks/
│   │   ├── useGeolocation.js          # Browser GPS wrapper hook
│   │   └── useAuth.js                 # Auth state helpers
│   ├── services/
│   │   └── api.js                     # Axios instance + interceptors
│   ├── stores/
│   │   └── authStore.js               # Zustand: user, token, activeCompany, activeMember
│   ├── utils/
│   │   ├── distance.js                # Haversine (client-side preview only)
│   │   └── format.js                  # Date, time, number formatters (per-company timezone)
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
  user: null,           // { id, name, email }
  token: null,          // Sanctum token string
  activeCompany: null,  // { id, name, address, latitude, longitude, radius_meter, timezone }
  activeMember: null,   // { id, user_id, company_id, role, is_active }

  // Actions
  login: (user, token) => void,
  logout: () => void,
  setUser: (user) => void,
  setActiveCompany: (company, member) => void,
  clearCompany: () => void,
}
```

All four fields are persisted in `localStorage` under key `ceklog-auth`. On logout, everything is cleared.

---

## Post-Login Flow

```
Login
  ↓
GET /auth/me → load user profile
  ↓
Redirect to / (Home)
  ↓
Home page loads GET /companies → shows company list
  ↓
  ├── No companies → user can create or join
  └── User clicks a company card
        ↓
     Navigate to /:companyId/reports (admin) or /:companyId/absen (employee)
        ↓
     CompanyGuard resolves company + membership → sets activeCompany/activeMember
        ↓
     AdminLayout or EmployeeLayout renders based on role
```

---

## Routing Structure

```
/                                 → Home.jsx (auth required — company list + join)
/login                            → Login.jsx (public)
/register                         → Register.jsx (public)
/company/create                   → Create.jsx (auth required)

/:companyId                       → CompanyGuard (resolves company context)
  ├── index                       → CompanyIndex (redirects to default page based on role)
  │
  ├── AdminLayout (role === admin)
  │   ├── /:companyId/reports
  │   ├── /:companyId/attendance
  │   ├── /:companyId/leaves
  │   ├── /:companyId/schedules
  │   ├── /:companyId/members
  │   └── /:companyId/company
  │
  └── EmployeeLayout (role === employee)
      ├── /:companyId/absen
      ├── /:companyId/riwayat
      └── /:companyId/izin
```

The `companyId` in the URL determines which company context is active. `CompanyGuard` fetches the user's companies, finds the matching one, and sets `activeCompany`/`activeMember` in the Zustand store. Each layout guards its own role — AdminLayout redirects employees to `/:companyId/absen`, EmployeeLayout redirects admins to `/:companyId/reports`.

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

Optional dropdown for quick company switching. On selection, calls `setActiveCompany(company, member)` and navigates to `/:companyId/reports` or `/:companyId/absen` based on role.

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

### Reports.jsx (default admin page)
- Month/year filter
- 4 summary stat cards: Total Hadir, Terlambat, Absen, Izin
- Per-employee table: Nama, Role, Hadir, Terlambat, Absen, Izin
- Export buttons: CSV / Excel

### Attendance.jsx
- Filterable table: date range + member filter
- Columns: Nama, Tanggal, Jam Masuk, Jam Keluar, Status, Lokasi Valid, Catatan
- Manual correction button per row (modal: update status + note)

### Leaves.jsx
- Tab: Pending | Semua
- Columns: Nama, Tanggal Mulai, Tanggal Selesai, Alasan, Status
- Per-row actions: Approve, Reject

### Schedules.jsx
- Table: all schedules — columns: Nama Jadwal, Jam Masuk, Jam Keluar, Hari Kerja, Toleransi, Anggota
- Create/edit schedule modal with tolerance fields
- `work_days` displayed as day name pills (Sen, Sel, Rab, etc.)
- Tolerance fields (in minutes): checkin_open_before, checkin_close_after, checkout_open_before, checkout_close_after (default 30)
- Member assignment via separate picker modal
- Check-in/out time windows calculated from schedule time ± tolerance
- Backend enforces schedule overlap detection (422 with `errors.conflicts[]` containing `member_id`, `conflicting_schedule_id`, `conflicting_schedule_name`) — frontend shows which members conflict and with which schedule

### Members.jsx
- Table: all members — columns: Nama, Email, Role, Status
- Invite member button (modal: input email + role)
- Per-row actions: change role, activate/deactivate, remove

### Company.jsx
- Company info cards: Informasi Umum (name, address, code, timezone) + Lokasi & Radius (lat, lng, radius)
- Interactive Leaflet map showing company location with marker + radius circle
- Edit modal: name, address, lat/lng (map click to pick), radius, timezone

---

## Employee Pages

### Absen.jsx
- Employee name, role, today's date
- Shows "Belum Ada Jadwal" if no schedule assigned to member
- Shows "Hari Libur" if today is not in schedule's work_days
- Shows "Sedang Izin" / "Menunggu Persetujuan Izin" if leave covers today
- `LocationIndicator` component (GPS status + radius visual)
- Check-in button — disabled if outside radius, GPS denied, no schedule, or outside time window
- Check-out button — disabled if not yet checked in today or outside time window
- Time window info from schedule tolerance: checkin window (start_time ± tolerance), checkout window (end_time ± tolerance)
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
| CompanyForm | name, address, latitude, longitude, radius_meter, timezone |
| InviteMemberForm | email, role |
| ScheduleForm | name, start_time, end_time, work_days (checkboxes), checkin_open_before, checkin_close_after, checkout_open_before, checkout_close_after, member_ids |
| LeaveForm | start_date, end_date, reason |
| AttendanceCorrectionForm | status, note |

---

## CompanyGuard

Wraps all `/:companyId/*` routes. Reads `companyId` from URL params, fetches the user's company list, finds the matching company + membership, and sets `activeCompany`/`activeMember` in the Zustand store. If the company is not found or user has no membership, redirects to `/`.

---

## Date & Time — utils/format.js

All display times use the **active company's timezone** (`activeCompany.timezone`), falling back to `Asia/Makassar` if not set. The timezone label is resolved automatically: `Asia/Jakarta` → WIB, `Asia/Makassar` → WITA, `Asia/Jayapura` → WIT.

```js
formatTanggal('2026-04-15')          // → "Rabu, 15 April 2026"
formatJam('2026-04-15T08:05:00Z')    // → "08.05 WITA" (or WIB/WIT based on company timezone)
formatJarak(47)                       // → "47m"
formatStatus('late')                  // → "Terlambat"
formatWorkDays('1,2,3,4,5')          // → "Sen – Jum"
```

---

## Key Business Rules (Frontend)

1. **GPS required** — check-in/out buttons always disabled if GPS permission denied.
2. **Radius required** — check-in/out buttons disabled if `dalamRadius === false`.
3. **Check-out requires check-in** — check-out button only enabled after today's check-in exists.
4. **Company context from URL** — the `companyId` URL param determines the active company. `CompanyGuard` resolves it and sets the store. If no valid company, redirect to `/`.
5. **Role enforcement** — AdminLayout redirects employees; EmployeeLayout redirects admins. Role is determined by the user's membership in the URL's company.
6. **Backend is authoritative** — client-side GPS check is UI feedback only. Always handle backend 4xx rejection gracefully with user-friendly error messages.
7. **Company switch** — navigating to a different `/:companyId/...` URL triggers CompanyGuard to resolve the new company context. The Home page (`/`) shows all companies.
8. **Home page** — `/` shows the user's company list with role badges, a create-company button, and a join-company form.

---

## Environment Variables

```env
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=Ceklog
```

---

## Notes

- All times displayed in the **active company's timezone** (stored in `activeCompany.timezone`), falling back to `Asia/Makassar` (WITA) if not set. Supported: `Asia/Jakarta` (WIB), `Asia/Pontianak` (WIB), `Asia/Makassar` (WITA), `Asia/Jayapura` (WIT).
- Distance unit: always **meters** in API responses and UI display.
- Use `TanStack Query` for all data fetching — no raw `useEffect` for API calls.
- Keep geolocation logic inside `useGeolocation.js` — never call `navigator.geolocation` directly in components.
- Company ID for API calls comes from `activeCompany.id` in the store (set by CompanyGuard from the URL param).
- All company-scoped routes use the `/:companyId/` prefix. Navigation between companies means changing the URL prefix.
- The same user can be admin in one company and employee in another — the layout and available pages adapt per company.
