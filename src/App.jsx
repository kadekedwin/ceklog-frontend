import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import CompanyCreate from './pages/company/Create'
import Dashboard from './pages/admin/Dashboard'
import Absen from './pages/employee/Absen'
import { PublicRoute } from './components/PublicRoute'
import { RootRedirect } from './components/RootRedirect'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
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
        <Route path="/admin/dashboard" element={<Dashboard />} />
        <Route path="/absen" element={<Absen />} />
        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </BrowserRouter>
  )
}
