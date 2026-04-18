import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import Home from './pages/Home'
import CompanyCreate from './pages/company/Create'
import CompanyGuard from './components/CompanyGuard'
import CompanyIndex from './components/CompanyIndex'
import AdminLayout from './components/layout/AdminLayout'
import EmployeeLayout from './components/layout/EmployeeLayout'
import Dashboard from './pages/admin/Dashboard'
import Members from './pages/admin/Members'
import Schedules from './pages/admin/Schedules'
import Attendance from './pages/admin/Attendance'
import Leaves from './pages/admin/Leaves'
import Company from './pages/admin/Company'
import Absen from './pages/employee/Absen'
import Izin from './pages/employee/Izin'
import { PublicRoute } from './components/PublicRoute'

export default function App() {
  return (
    <BrowserRouter>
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
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="members" element={<Members />} />
            <Route path="schedules" element={<Schedules />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="leaves" element={<Leaves />} />
            <Route path="company" element={<Company />} />
          </Route>
          <Route element={<EmployeeLayout />}>
            <Route path="absen" element={<Absen />} />
            <Route path="izin" element={<Izin />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
