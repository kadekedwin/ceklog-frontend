import axios from 'axios'
import { useAuthStore } from '../stores/authStore'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const skip = err.config?._skipAuthRedirect
    if (!skip && err.response?.status === 401) {
      const { token, logout } = useAuthStore.getState()
      if (token) {
        logout()
        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
      }
    }
    return Promise.reject(err)
  }
)

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
}

export const companyApi = {
  list: () =>
    api
      .get('/companies', { _skipAuthRedirect: true })
      .then((r) => r.data),
  create: (payload) => api.post('/companies', payload).then((r) => r.data),
  get: (id) => api.get(`/companies/${id}`).then((r) => r.data),
  update: (id, payload) =>
    api.put(`/companies/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/companies/${id}`).then((r) => r.data),
  join: (code) => api.post('/companies/join', { code }).then((r) => r.data),
}

export const memberApi = {
  list: (companyId) =>
    api.get(`/companies/${companyId}/members`).then((r) => r.data),
  invite: (companyId, payload) =>
    api.post(`/companies/${companyId}/members`, payload).then((r) => r.data),
  update: (companyId, memberId, payload) =>
    api
      .patch(`/companies/${companyId}/members/${memberId}`, payload)
      .then((r) => r.data),
  remove: (companyId, memberId) =>
    api
      .delete(`/companies/${companyId}/members/${memberId}`)
      .then((r) => r.data),
}

export const scheduleApi = {
  list: (companyId) =>
    api.get(`/companies/${companyId}/schedules`).then((r) => r.data),
  create: (companyId, payload) =>
    api.post(`/companies/${companyId}/schedules`, payload).then((r) => r.data),
  update: (companyId, scheduleId, payload) =>
    api
      .put(`/companies/${companyId}/schedules/${scheduleId}`, payload)
      .then((r) => r.data),
  remove: (companyId, scheduleId) =>
    api
      .delete(`/companies/${companyId}/schedules/${scheduleId}`)
      .then((r) => r.data),
  addMembers: (companyId, scheduleId, memberIds) =>
    api
      .post(`/companies/${companyId}/schedules/${scheduleId}/members`, {
        member_ids: memberIds,
      })
      .then((r) => r.data),
  removeMembers: (companyId, scheduleId, memberIds) =>
    api
      .delete(`/companies/${companyId}/schedules/${scheduleId}/members`, {
        data: { member_ids: memberIds },
      })
      .then((r) => r.data),
}

export const attendanceApi = {
  list: (companyId, params) =>
    api
      .get(`/companies/${companyId}/attendance`, { params })
      .then((r) => r.data),
  me: (companyId, params) =>
    api
      .get(`/companies/${companyId}/attendance/me`, { params })
      .then((r) => r.data),
  checkIn: (companyId, payload) =>
    api
      .post(`/companies/${companyId}/attendance/check-in`, payload)
      .then((r) => r.data),
  checkOut: (companyId, payload) =>
    api
      .patch(`/companies/${companyId}/attendance/check-out`, payload)
      .then((r) => r.data),
  get: (companyId, attendanceId) =>
    api
      .get(`/companies/${companyId}/attendance/${attendanceId}`)
      .then((r) => r.data),
  correct: (companyId, attendanceId, payload) =>
    api
      .patch(`/companies/${companyId}/attendance/${attendanceId}`, payload)
      .then((r) => r.data),
  remove: (companyId, attendanceId) =>
    api
      .delete(`/companies/${companyId}/attendance/${attendanceId}`)
      .then((r) => r.data),
}

export const leaveApi = {
  list: (companyId, params) =>
    api
      .get(`/companies/${companyId}/leaves`, { params })
      .then((r) => r.data),
  me: (companyId) =>
    api.get(`/companies/${companyId}/leaves/me`).then((r) => r.data),
  create: (companyId, payload) =>
    api.post(`/companies/${companyId}/leaves`, payload).then((r) => r.data),
  approve: (companyId, leaveId) =>
    api
      .patch(`/companies/${companyId}/leaves/${leaveId}/approve`)
      .then((r) => r.data),
  reject: (companyId, leaveId) =>
    api
      .patch(`/companies/${companyId}/leaves/${leaveId}/reject`)
      .then((r) => r.data),
  cancel: (companyId, leaveId) =>
    api
      .delete(`/companies/${companyId}/leaves/${leaveId}`)
      .then((r) => r.data),
}

export const reportApi = {
  summary: (companyId, params) =>
    api
      .get(`/companies/${companyId}/reports/summary`, { params })
      .then((r) => r.data),
  exportFile: (companyId, params) =>
    api.get(`/companies/${companyId}/reports/export`, {
      params,
      responseType: 'blob',
    }),
}
