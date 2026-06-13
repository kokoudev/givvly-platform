/**
 * Authentication Hook & Provider
 * Secure auth context with token refresh, session management, and error handling
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
  useRef,
} from 'react'
import axiosInstance from '../lib/axiosConfig'
import { config } from '../config'

interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  phone?: string
  role: string
  kycStatus?: string
  profilePictureUrl?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  refreshToken: string | null
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null
  clearError: () => void
  login: (email: string, password: string) => Promise<{ user: User; token: string }>
  register: (data: {
    email: string
    password: string
    firstName: string
    lastName: string
  }) => Promise<{ user: User; token: string }>
  logout: () => Promise<void>
  loginWithGoogle: (idToken: string) => Promise<{ user: User; token: string }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Session inactivity timeout
const SESSION_TIMEOUT = config.security.sessionTimeout
const TOKEN_REFRESH_INTERVAL = config.security.tokenRefreshInterval

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('auth_token'))
  const [refreshToken, setRefreshToken] = useState<string | null>(() =>
    localStorage.getItem('refresh_token')
  )
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const inactivityTimeoutRef = useRef<NodeJS.Timeout>()
  const tokenRefreshTimeoutRef = useRef<NodeJS.Timeout>()

  // Clear error message
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Setup inactivity timer (auto-logout after inactivity)
  const setupInactivityTimer = useCallback(() => {
    if (inactivityTimeoutRef.current) {
      clearTimeout(inactivityTimeoutRef.current)
    }

    inactivityTimeoutRef.current = setTimeout(() => {
      console.warn('Session timed out due to inactivity')
      setUser(null)
      setToken(null)
      setRefreshToken(null)
      localStorage.removeItem('auth_token')
      localStorage.removeItem('refresh_token')
    }, SESSION_TIMEOUT)
  }, [])

  // Reset inactivity timer on user activity
  useEffect(() => {
    if (!token) return

    const resetTimer = () => setupInactivityTimer()
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart']

    events.forEach((event) => {
      document.addEventListener(event, resetTimer)
    })

    setupInactivityTimer()

    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, resetTimer)
      })
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current)
      }
    }
  }, [token, setupInactivityTimer])

  // Check token validity on mount
  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        try {
          const response = await axiosInstance.get('/users/me')
          setUser(response.data.data || response.data)
          setIsLoading(false)
        } catch (error: any) {
          console.error('Auth check failed:', error.message)
          localStorage.removeItem('auth_token')
          localStorage.removeItem('refresh_token')
          setToken(null)
          setRefreshToken(null)
          setUser(null)
          setIsLoading(false)
        }
      } else {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [])

  // Setup periodic token refresh (every 15 minutes)
  useEffect(() => {
    if (!token || !refreshToken) return

    const scheduleTokenRefresh = () => {
      if (tokenRefreshTimeoutRef.current) {
        clearTimeout(tokenRefreshTimeoutRef.current)
      }

      tokenRefreshTimeoutRef.current = setTimeout(async () => {
        try {
          const response = await axiosInstance.post('/auth/refresh', { refreshToken })
          const newToken = response.data.token
          const newRefreshToken = response.data.refreshToken

          localStorage.setItem('auth_token', newToken)
          localStorage.setItem('refresh_token', newRefreshToken)
          setToken(newToken)
          setRefreshToken(newRefreshToken)

          scheduleTokenRefresh()
        } catch (error) {
          console.error('Token refresh failed:', error)
          localStorage.removeItem('auth_token')
          localStorage.removeItem('refresh_token')
          setToken(null)
          setRefreshToken(null)
          setUser(null)
        }
      }, TOKEN_REFRESH_INTERVAL)
    }

    scheduleTokenRefresh()

    return () => {
      if (tokenRefreshTimeoutRef.current) {
        clearTimeout(tokenRefreshTimeoutRef.current)
      }
    }
  }, [token, refreshToken])

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await axiosInstance.post('/auth/login', { email, password })
      const { token: newToken, refreshToken: newRefreshToken, user: userData } = response.data

      localStorage.setItem('auth_token', newToken)
      localStorage.setItem('refresh_token', newRefreshToken)
      setToken(newToken)
      setRefreshToken(newRefreshToken)
      setUser(userData)

      return { user: userData, token: newToken }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Login failed'
      setError(errorMessage)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (data: {
    email: string
    password: string
    firstName: string
    lastName: string
  }) => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await axiosInstance.post('/auth/register', data)
      const { token: newToken, refreshToken: newRefreshToken, user: userData } = response.data

      localStorage.setItem('auth_token', newToken)
      localStorage.setItem('refresh_token', newRefreshToken)
      setToken(newToken)
      setRefreshToken(newRefreshToken)
      setUser(userData)

      return { user: userData, token: newToken }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Registration failed'
      setError(errorMessage)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      setIsLoading(true)
      // Optionally call logout endpoint to invalidate token on backend
      if (token) {
        await axiosInstance.post('/auth/logout')
      }
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      localStorage.removeItem('auth_token')
      localStorage.removeItem('refresh_token')
      setToken(null)
      setRefreshToken(null)
      setUser(null)
      setIsLoading(false)

      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current)
      }
      if (tokenRefreshTimeoutRef.current) {
        clearTimeout(tokenRefreshTimeoutRef.current)
      }
    }
  }

  const loginWithGoogle = async (idToken: string) => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await axiosInstance.post('/auth/login-google', { idToken })
      const { token: newToken, refreshToken: newRefreshToken, user: userData } = response.data

      localStorage.setItem('auth_token', newToken)
      localStorage.setItem('refresh_token', newRefreshToken)
      setToken(newToken)
      setRefreshToken(newRefreshToken)
      setUser(userData)

      return { user: userData, token: newToken }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Google login failed'
      setError(errorMessage)
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        refreshToken,
        isLoading,
        isAuthenticated: !!user && !!token,
        error,
        clearError,
        login,
        register,
        logout,
        loginWithGoogle,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
