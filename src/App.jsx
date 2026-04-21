import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Home from './pages/Home'
import CompanyCreate from './pages/company/Create'
import CompanyGuard from './components/CompanyGuard'
import CompanyIndex from './components/CompanyIndex'
import AdminLayout from './components/layout/AdminLayout'
import EmployeeLayout from './components/layout/EmployeeLayout'
import Members from './pages/admin/Members'
import Schedules from './pages/admin/Schedules'
import Attendance from './pages/admin/Attendance'
import Leaves from './pages/admin/Leaves'
import Company from './pages/admin/Company'
import Reports from './pages/admin/Reports'
import Absen from './pages/employee/Absen'
import Izin from './pages/employee/Izin'
import Riwayat from './pages/employee/Riwayat'
import { PublicRoute } from './components/PublicRoute'
import { Toaster } from 'react-hot-toast'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '16px',
            padding: '12px 20px',
            fontSize: '14px',
            fontWeight: 500,
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route path="/company/create" element={<CompanyCreate />} />
        <Route path="/:companyId" element={<CompanyGuard />}>
          <Route index element={<CompanyIndex />} />
          <Route element={<AdminLayout />}>
            <Route path="members" element={<Members />} />
            <Route path="schedules" element={<Schedules />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="leaves" element={<Leaves />} />
            <Route path="reports" element={<Reports />} />
            <Route path="company" element={<Company />} />
          </Route>
          <Route element={<EmployeeLayout />}>
            <Route path="absen" element={<Absen />} />
            <Route path="riwayat" element={<Riwayat />} />
            <Route path="izin" element={<Izin />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
