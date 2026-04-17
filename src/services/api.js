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
}
