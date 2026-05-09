import axios from 'axios'

// Single shared axios instance. Importing this everywhere keeps the base URL
// + auth header logic consistent across the app.
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
})

// Attach the JWT (if present) on every request. Stored in localStorage so it
// survives reloads but is cleared on logout / 401.
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Centralised error logging — every failed request gets full context in the
// console so debugging in DevTools is one click. We still bubble the error
// so each caller can render its own UI message.
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API Error]', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
      data: error.response?.data,
    })
    return Promise.reject(error)
  }
)

// Helper to extract a user-friendly message from any axios error.
// Used across pages to render the same shape of error UI.
export const getErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  return (
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    fallback
  )
}

export default API
