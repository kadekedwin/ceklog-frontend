## API Endpoints

All routes prefixed with `/api`. Protected with `auth:sanctum` unless marked **Public**.

Role context per request: `user_id` from token + `company_id` from URL → query `company_members` → resolve role.

---

### A — Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register new user account |
| POST | `/auth/login` | Public | Login, returns Sanctum token |
| POST | `/auth/logout` | User | Invalidate current token |
| GET | `/auth/me` | User | Get currently logged-in user profile |
| PUT | `/auth/me` | User | Update own name / password |

---

### C — Companies
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/companies` | User | List user's companies |
| POST | `/companies` | User | Create new company (creator auto-assigned as admin) |
| GET | `/companies/:id` | Member | Get company detail |
| PUT | `/companies/:id` | Admin | Update company info / GPS radius |
| DELETE | `/companies/:id` | Admin | Delete company |

---

### M — Members
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/companies/:id/members` | Admin | List all members of company |
| POST | `/companies/:id/members` | Admin | Invite / add member to company |
| PATCH | `/companies/:cid/members/:mid` | Admin | Update member role or active status |
| DELETE | `/companies/:cid/members/:mid` | Admin | Remove member from company |

---

### S — Schedules
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/companies/:id/schedules` | Member | List company work schedules (includes assigned members) |
| POST | `/companies/:id/schedules` | Admin | Create new schedule (optional `member_ids` to assign members) |
| PUT | `/companies/:cid/schedules/:sid` | Admin | Update schedule (optional `member_ids` to sync members) |
| DELETE | `/companies/:cid/schedules/:sid` | Admin | Delete schedule |
| POST | `/companies/:cid/schedules/:sid/members` | Admin | Add members to schedule |
| DELETE | `/companies/:cid/schedules/:sid/members` | Admin | Remove members from schedule |

---

### Ab — Attendance
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/companies/:id/attendance/check-in` | Member | Check-in with GPS coordinates |
| PATCH | `/companies/:id/attendance/check-out` | Member | Check-out, update GPS |
| GET | `/companies/:id/attendance` | Admin | List all attendance records in company |
| GET | `/companies/:id/attendance/me` | Member | Get own attendance records in this company |
| GET | `/companies/:cid/attendance/:aid` | Admin | Get single attendance record detail |
| PATCH | `/companies/:cid/attendance/:aid` | Admin | Manual correction of attendance record |
| DELETE | `/companies/:cid/attendance/:aid` | Admin | Delete attendance record (confirmation modal) |

---

### L — Leave Requests
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/companies/:id/leaves` | Member | Submit leave request |
| GET | `/companies/:id/leaves` | Admin | List all leave requests in company |
| GET | `/companies/:id/leaves/me` | Member | Get own leave request history |
| PATCH | `/companies/:cid/leaves/:lid/approve` | Admin | Approve leave → auto-insert attendance records with status 'leave' |
| PATCH | `/companies/:cid/leaves/:lid/reject` | Admin | Reject leave request |
| DELETE | `/companies/:cid/leaves/:lid` | Member | Cancel own leave (pending status only) |

---

### R — Reports
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/companies/:id/reports/summary` | Admin | Monthly attendance summary / statistics |
| GET | `/companies/:id/reports/export` | Admin | Export CSV/Excel attendance recap |

**Total: 30 endpoints across 6 groups**

---

## API Response Format

```json
// Success
{
  "success": true,
  "message": "Check-in berhasil",
  "data": {}
}

// Error
{
  "success": false,
  "message": "Anda berada di luar jangkauan lokasi kerja",
  "errors": {}
}
```

## API Examples

All authenticated endpoints require Authorization: Bearer {token}. All POST/PUT/PATCH bodies are Content-Type: application/json.

---
Auth

POST /api/auth/register

Request
{
"name": "Budi Santoso",
"email": "budi@example.com",
"password": "rahasia123",
"password_confirmation": "rahasia123"
}
Response 201
{
"success": true,
"message": "Registrasi berhasil",
"data": {
    "user": { "id": 1, "name": "Budi Santoso", "email": "budi@example.com", "created_at": "2026-04-17T01:23:45.000000Z", "updated_at":
"2026-04-17T01:23:45.000000Z" },
    "token": "1|abcdef0123456789..."
}
}

POST /api/auth/login

Request
{ "email": "budi@example.com", "password": "rahasia123" }
Response 200
{
"success": true,
"message": "Login berhasil",
"data": {
    "user": { "id": 1, "name": "Budi Santoso", "email": "budi@example.com" },
    "token": "2|xyz789..."
}
}
Response 422 (wrong credentials)
{ "success": false, "message": "Email atau password salah", "errors": { "email": ["Email atau password salah"] } }

POST /api/auth/logout

Request — no body
Response 200
{ "success": true, "message": "Logout berhasil", "data": null }

GET /api/auth/me

Response 200
{
"success": true,
"message": "OK",
"data": {
    "id": 1, "name": "Budi Santoso", "email": "budi@example.com",
    "memberships": [
    { "id": 5, "user_id": 1, "company_id": 3, "role": "admin", "is_active": true,
        "joined_at": "2026-04-10T08:00:00.000000Z",
        "company": { "id": 3, "name": "Toko Maju Jaya", "radius_meter": 100 } }
    ]
}
}

PUT /api/auth/me

Request
{ "name": "Budi S.", "password": "barubaru123", "password_confirmation": "barubaru123" }
Response 200
{ "success": true, "message": "Profil diperbarui", "data": { "id": 1, "name": "Budi S.", "email": "budi@example.com" } }

---
Companies

POST /api/companies

Request
{
"name": "Toko Maju Jaya",
"address": "Jl. Sudirman No. 1, Makassar",
"latitude": -5.1477,
"longitude": 119.4327,
"radius_meter": 100
}
Response 201
{
"success": true,
"message": "Perusahaan berhasil dibuat",
"data": { "id": 3, "name": "Toko Maju Jaya", "address": "Jl. Sudirman No. 1, Makassar",
            "latitude": "-5.1477000", "longitude": "119.4327000", "radius_meter": 100,
            "created_at": "2026-04-17T01:30:00.000000Z" }
}

GET /api/companies/{id}

Response 200
{ "success": true, "message": "OK",
"data": { "id": 3, "name": "Toko Maju Jaya", "address": "Jl. Sudirman No. 1, Makassar",
            "latitude": "-5.1477000", "longitude": "119.4327000", "radius_meter": 100 } }

PUT /api/companies/{id}

Request
{ "name": "Toko Maju Jaya Pusat", "radius_meter": 150 }
Response 200
{ "success": true, "message": "Perusahaan diperbarui",
"data": { "id": 3, "name": "Toko Maju Jaya Pusat", "radius_meter": 150 } }

DELETE /api/companies/{id}

Response 200
{ "success": true, "message": "Perusahaan dihapus", "data": null }

---
Members

GET /api/companies/{id}/members

Response 200
{
"success": true, "message": "OK",
"data": [
    { "id": 5, "user_id": 1, "company_id": 3, "role": "admin", "is_active": true,
    "joined_at": "2026-04-10T08:00:00.000000Z",
    "user": { "id": 1, "name": "Budi Santoso", "email": "budi@example.com" } },
    { "id": 6, "user_id": 2, "company_id": 3, "role": "employee", "is_active": true,
    "joined_at": "2026-04-12T09:15:00.000000Z",
    "user": { "id": 2, "name": "Siti", "email": "siti@example.com" } }
]
}

POST /api/companies/{id}/members

Request
{ "email": "siti@example.com", "role": "employee" }
Response 201
{ "success": true, "message": "Anggota ditambahkan",
"data": { "id": 6, "user_id": 2, "company_id": 3, "role": "employee", "is_active": true,
            "user": { "id": 2, "name": "Siti", "email": "siti@example.com" } } }

PATCH /api/companies/{cid}/members/{mid}

Request
{ "role": "admin", "is_active": true }
Response 200
{ "success": true, "message": "Anggota diperbarui",
"data": { "id": 6, "role": "admin", "is_active": true,
            "user": { "id": 2, "name": "Siti", "email": "siti@example.com" } } }

DELETE /api/companies/{cid}/members/{mid}

Response 200
{ "success": true, "message": "Anggota dihapus", "data": null }

---
Schedules

GET /api/companies/{id}/schedules

Response:
{
"success": true,
"message": "OK",
"data": [
    {
    "id": 1,
    "company_id": "{id}",
    "name": "Shift Pagi",
    "start_time": "08:00:00",
    "end_time": "17:00:00",
    "work_days": "1,2,3,4,5",
    "created_at": "2026-04-18T10:00:00.000000Z",
    "updated_at": "2026-04-18T10:00:00.000000Z",
    "members": [
        {
        "id": 2,
        "user_id": 3,
        "company_id": "{id}",
        "role": "employee",
        "is_active": 1,
        "joined_at": "2026-04-16T12:00:00.000000Z",
        "updated_at": "2026-04-16T12:00:00.000000Z",
        "pivot": {
            "schedule_id": 1,
            "member_id": 2,
            "created_at": "2026-04-18T10:00:00.000000Z"
        },
        "user": {
            "id": 3,
            "name": "Budi Santoso",
            "email": "budi@example.com",
            "created_at": "2026-04-16T10:00:00.000000Z",
            "updated_at": "2026-04-16T10:00:00.000000Z"
        }
        }
    ]
    }
]
}

---
POST /api/companies/{id}/schedules

Request:
{
"name": "Shift Pagi",
"start_time": "08:00",
"end_time": "17:00",
"work_days": "1,2,3,4,5",
"member_ids": [2, 5, 7]
}

Response (201):
{
"success": true,
"message": "Jadwal dibuat",
"data": {
    "id": 1,
    "company_id": "{id}",
    "name": "Shift Pagi",
    "start_time": "08:00:00",
    "end_time": "17:00:00",
    "work_days": "1,2,3,4,5",
    "created_at": "2026-04-18T10:00:00.000000Z",
    "updated_at": "2026-04-18T10:00:00.000000Z",
    "members": [
    {
        "id": 2,
        "user_id": 3,
        "company_id": "{id}",
        "role": "employee",
        "is_active": 1,
        "joined_at": "2026-04-16T12:00:00.000000Z",
        "updated_at": "2026-04-16T12:00:00.000000Z",
        "pivot": { "schedule_id": 1, "member_id": 2, "created_at": "2026-04-18T10:00:00.000000Z" },
        "user": { "id": 3, "name": "Budi Santoso", "email": "budi@example.com", "created_at":
"2026-04-16T10:00:00.000000Z", "updated_at": "2026-04-16T10:00:00.000000Z" }
    }
    ]
}
}

▎ member_ids is optional — omit it to create a schedule with no members assigned.

---
PUT /api/companies/{cid}/schedules/{sid}

Request:
{
"name": "Shift Pagi (Revisi)",
"member_ids": [2, 8]
}

Response:
{
"success": true,
"message": "Jadwal diperbarui",
"data": { "..." }
}

▎ member_ids on update does a sync — replaces all current members with the provided list.

---
DELETE /api/companies/{cid}/schedules/{sid}

Response 200
{ "success": true, "message": "Jadwal dihapus", "data": null }

---
POST /api/companies/{cid}/schedules/{sid}/members

Request:
{
"member_ids": [5, 7]
}

Response:
{
"success": true,
"message": "Anggota jadwal ditambahkan",
"data": { "..." }
}

▎ Adds members without removing existing ones (syncWithoutDetaching).

---
DELETE /api/companies/{cid}/schedules/{sid}/members

Request:
{
"member_ids": [5]
}

Response:
{
"success": true,
"message": "Anggota jadwal dihapus",
"data": { "..." }
}

---
Attendance

POST /api/companies/{id}/attendance/check-in

Request
{ "latitude": -5.14772, "longitude": 119.43275 }
Response 201 (within radius)
{
"success": true, "message": "Check-in berhasil",
"data": {
    "attendance": {
    "id": 101, "member_id": 6, "schedule_id": 10, "date": "2026-04-17",
    "check_in_time": "2026-04-17T07:55:12.000000Z",
    "check_in_lat": "-5.1477200", "check_in_lng": "119.4327500",
    "is_location_valid": true, "status": "present"
    },
    "distance_meter": 12
}
}
Response 422 (out of radius)
{
"success": false, "message": "Anda berada di luar jangkauan lokasi kerja",
"errors": {},
"data": { "distance_meter": 540, "radius_meter": 100 }
}
Response 409 (already checked in)
{ "success": false, "message": "Anda sudah melakukan check-in hari ini", "errors": {} }

PATCH /api/companies/{id}/attendance/check-out

Request
{ "latitude": -5.14770, "longitude": 119.43280 }
Response 200
{
"success": true, "message": "Check-out berhasil",
"data": {
    "attendance": {
    "id": 101, "date": "2026-04-17",
    "check_in_time": "2026-04-17T07:55:12.000000Z",
    "check_out_time": "2026-04-17T17:02:45.000000Z",
    "check_out_lat": "-5.1477000", "check_out_lng": "119.4328000",
    "status": "present"
    },
    "distance_meter": 8
}
}
Response 422 (no check-in)
{ "success": false, "message": "Anda belum check-in hari ini", "errors": {} }

GET /api/companies/{id}/attendance

Optional query: ?member_id=6&status=late&start_date=2026-04-01&end_date=2026-04-30
Response 200 (paginated, 50/page)
{
"success": true, "message": "OK",
"data": {
    "current_page": 1,
    "data": [
    { "id": 101, "member_id": 6, "date": "2026-04-17",
        "check_in_time": "2026-04-17T07:55:12.000000Z", "status": "present",
        "is_location_valid": true,
        "member": { "id": 6, "user": { "id": 2, "name": "Siti" } },
        "schedule": { "id": 10, "name": "Shift Pagi" } }
    ],
    "per_page": 50, "total": 1, "last_page": 1
}
}

GET /api/companies/{id}/attendance/me

Optional ?start_date=&end_date=. Same paginated shape, scoped to caller.

GET /api/companies/{cid}/attendance/{aid}

Response 200
{
"success": true, "message": "OK",
"data": {
    "id": 101, "member_id": 6, "schedule_id": 10, "date": "2026-04-17",
    "check_in_time": "2026-04-17T07:55:12.000000Z",
    "check_out_time": "2026-04-17T17:02:45.000000Z",
    "status": "present", "note": null,
    "member": { "id": 6, "user": { "id": 2, "name": "Siti", "email": "siti@example.com" } },
    "schedule": { "id": 10, "name": "Shift Pagi" }
}
}

PATCH /api/companies/{cid}/attendance/{aid}

Request
{ "status": "present", "check_in_time": "2026-04-17 08:05:00", "note": "Koreksi manual: GPS error pagi tadi" }
Response 200
{
"success": true, "message": "Catatan absensi diperbarui",
"data": { "id": 101, "status": "present",
            "check_in_time": "2026-04-17T08:05:00.000000Z",
            "note": "Koreksi manual: GPS error pagi tadi" }
}

DELETE /api/companies/{cid}/attendance/{aid}

Response 200
{
"success": true,
"message": "Catatan absensi berhasil dihapus",
"data": null
}

---
Leave Requests

POST /api/companies/{id}/leaves

Request
{ "start_date": "2026-04-20", "end_date": "2026-04-22", "reason": "Acara keluarga" }
Response 201
{
"success": true, "message": "Permintaan cuti diajukan",
"data": { "id": 50, "member_id": 6, "start_date": "2026-04-20", "end_date": "2026-04-22",
            "reason": "Acara keluarga", "status": "pending", "approved_by": null }
}

GET /api/companies/{id}/leaves

Optional ?status=pending
Response 200 (paginated)
{
"success": true, "message": "OK",
"data": {
    "current_page": 1,
    "data": [
    { "id": 50, "member_id": 6, "start_date": "2026-04-20", "end_date": "2026-04-22",
        "reason": "Acara keluarga", "status": "pending", "approved_by": null,
        "member": { "id": 6, "user": { "id": 2, "name": "Siti" } },
        "approver": null }
    ],
    "per_page": 50, "total": 1
}
}

GET /api/companies/{id}/leaves/me

Same shape as above, scoped to caller.

PATCH /api/companies/{cid}/leaves/{lid}/approve

Request — no body
Response 200
{
"success": true, "message": "Permintaan cuti disetujui",
"data": {
    "leave": { "id": 50, "status": "approved", "approved_by": 5,
                "start_date": "2026-04-20", "end_date": "2026-04-22" },
    "attendance_records_inserted": 3
}
}

PATCH /api/companies/{cid}/leaves/{lid}/reject

Request — no body
Response 200
{ "success": true, "message": "Permintaan cuti ditolak",
"data": { "id": 50, "status": "rejected", "approved_by": 5 } }

DELETE /api/companies/{cid}/leaves/{lid}

Response 200
{ "success": true, "message": "Permintaan cuti dibatalkan", "data": null }
Response 422 (already approved/rejected)
{ "success": false, "message": "Hanya cuti dengan status pending yang dapat dibatalkan", "errors": {} }

---
Reports

GET /api/companies/{id}/reports/summary

Optional ?month=4&year=2026 (defaults to current month/year)
Response 200
{
"success": true, "message": "OK",
"data": {
    "period": { "month": 4, "year": 2026, "start_date": "2026-04-01", "end_date": "2026-04-30" },
    "totals": { "present": 38, "late": 6, "absent": 4, "leave": 3 },
    "members": [
    {
        "member_id": 5, "role": "admin",
        "user": { "id": 1, "name": "Budi Santoso", "email": "budi@example.com" },
        "breakdown": { "present": 20, "late": 2, "absent": 1, "leave": 0 }
    },
    {
        "member_id": 6, "role": "employee",
        "user": { "id": 2, "name": "Siti", "email": "siti@example.com" },
        "breakdown": { "present": 18, "late": 4, "absent": 3, "leave": 3 }
    }
    ]
}
}

GET /api/companies/{id}/reports/export

Optional ?format=xlsx|csv&start_date=2026-04-01&end_date=2026-04-30 (default xlsx)
Response 200 — binary file download
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet
Content-Disposition: attachment; filename="attendance-company-3-20260417-093045.xlsx"
Sheet columns: Tanggal | Nama Karyawan | Email | Jadwal | Check-in | Check-out | Status | Lokasi Valid | Catatan

---
Common Error Responses

401 — Unauthenticated (missing/invalid token)
{ "success": false, "message": "Unauthenticated", "errors": {} }

403 — Not a member / not admin
{ "success": false, "message": "You are not an active member of this company", "errors": {} }
{ "success": false, "message": "Admin access required", "errors": {} }

404 — Resource not found
{ "success": false, "message": "Anggota tidak ditemukan", "errors": {} }

422 — Validation failed
{
"success": false,
"message": "The email field is required.",
"errors": { "email": ["The email field is required."], "password": ["The password field is required."] }
}