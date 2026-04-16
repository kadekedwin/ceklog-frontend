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
| GET | `/companies/:id/schedules` | Member | List company work schedules |
| POST | `/companies/:id/schedules` | Admin | Create new schedule |
| PUT | `/companies/:cid/schedules/:sid` | Admin | Update schedule |
| DELETE | `/companies/:cid/schedules/:sid` | Admin | Delete schedule |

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

---