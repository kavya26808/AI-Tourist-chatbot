import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const detail = error.response?.data?.detail
    if (detail) error.message = Array.isArray(detail) ? detail.map((item) => item.msg).join(', ') : detail
    else if (error.code === 'ERR_NETWORK') error.message = 'Cannot reach the backend. Start FastAPI and check VITE_API_BASE_URL.'
    return Promise.reject(error)
  },
)

export default api

