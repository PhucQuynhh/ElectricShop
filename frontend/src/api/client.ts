import axios from 'axios'

export const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthCall = String(err.config?.url ?? '').startsWith('/auth/')
    if (err.response?.status === 401 && !isAuthCall && localStorage.getItem('token')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.assign('/login')
    }
    return Promise.reject(new Error(err.response?.data?.message || 'Không kết nối được máy chủ, vui lòng thử lại'))
  },
)

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : 'Lỗi không xác định'
}
