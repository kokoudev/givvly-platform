/**
 * Axios Configuration
 * Centralized HTTP client with security features
 */

import axios, { AxiosError, AxiosInstance } from 'axios'
import { config } from '../config'

// Create axios instance
export const axiosInstance: AxiosInstance = axios.create({
  baseURL: config.api.baseUrl,
  timeout: config.api.timeout,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
  withCredentials: true, // Include cookies for CSRF protection
})

// Request interceptor - Add auth token & security headers
axiosInstance.interceptors.request.use(
  (requestConfig) => {
    // Add JWT token from localStorage
    const token = localStorage.getItem('auth_token')
    if (token) {
      requestConfig.headers.Authorization = `Bearer ${token}`
    }

    // Add CSRF token if available
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content')
    if (csrfToken) {
      requestConfig.headers['X-CSRF-Token'] = csrfToken
    }

    // Add request ID for tracing
    requestConfig.headers['X-Request-ID'] = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    return requestConfig
  },
  (error) => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor - Handle errors & token refresh
let isRefreshing = false
let failedQueue: Array<{
  onSuccess: (token: string) => void
  onError: (error: any) => void
}> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.onError(error)
    } else if (token) {
      prom.onSuccess(token)
    }
  })

  failedQueue = []
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any

    // Handle 401 (Unauthorized)
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((onSuccess, onError) => {
          failedQueue.push({ onSuccess, onError })
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            return axiosInstance(originalRequest)
          })
          .catch((err) => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        const refreshToken = localStorage.getItem('refresh_token')
        if (!refreshToken) {
          throw new Error('No refresh token')
        }

        const response = await axios.post(`${config.api.baseUrl}/auth/refresh`, {
          refreshToken,
        })

        const { token } = response.data
        localStorage.setItem('auth_token', token)

        axiosInstance.defaults.headers.Authorization = `Bearer ${token}`
        originalRequest.headers.Authorization = `Bearer ${token}`

        processQueue(null, token)

        return axiosInstance(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.removeItem('auth_token')
        localStorage.removeItem('refresh_token')
        window.location.href = '/auth/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    // Handle 403 (Forbidden)
    if (error.response?.status === 403) {
      console.error('Access forbidden:', error.response.data)
      // Optionally redirect to unauthorized page
    }

    // Handle 429 (Rate Limited)
    if (error.response?.status === 429) {
      console.warn('Rate limited, retrying after delay')
      const delay = parseInt(error.response.headers['retry-after'] || '60') * 1000
      await new Promise((resolve) => setTimeout(resolve, delay))
      return axiosInstance(originalRequest)
    }

    // Handle network errors
    if (!error.response) {
      console.error('Network error:', error.message)
    }

    return Promise.reject(error)
  }
)

export default axiosInstance
