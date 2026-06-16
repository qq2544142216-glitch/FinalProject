import { create } from 'zustand'
import { useNavigate } from 'react-router-dom'
import { useState, useCallback, useMemo } from 'react'
import { authService, userService, type LoginParams, type RegisterParams, type UserStatus } from '@/services/auth'
import { toast } from '@/lib/toast'

interface AuthState {
  userStatus: UserStatus | null
  user: any | null
  token: string | null
  setUserStatus: (status: UserStatus | null) => void
  setAuth: (user: any | null, token: string | null) => void
}

const useAuthStore = create<AuthState>((set) => ({
  userStatus: JSON.parse(localStorage.getItem('userStatus') || 'null'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token'),
  setUserStatus: (status) => set({ userStatus: status }),
  setAuth: (user, token) => set({ user, token }),
}))

export interface UseAuthReturn {
  loading: boolean
  error: string | null
  isLoggedIn: boolean
  isPremium: boolean
  user: any | null
  token: string | null
  userStatus: UserStatus | null
  quota: { used: number; limit: number; remaining: number }
  canDraw: boolean
  login: (params: LoginParams) => Promise<any>
  register: (params: RegisterParams) => Promise<any>
  logout: () => Promise<void>
  fetchStatus: () => Promise<void>
  setAuth: (user: any | null, token: string | null) => void
}

export function useAuth(): UseAuthReturn {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const { userStatus, setUserStatus, user, token, setAuth } = useAuthStore()

  const isLoggedIn = useMemo(() => !!token, [token])
  const isPremium = useMemo(() => {
    // 综合判断：检查 user 对象或 userStatus 状态中的 userType
    return user?.userType === 1 || userStatus?.userType === 1
  }, [user, userStatus])

  const fetchStatus = useCallback(async () => {
    try {
      const status = await userService.getStatus()
      setUserStatus(status)
      localStorage.setItem('userStatus', JSON.stringify(status))
    } catch (e: any) {
      console.error('Failed to fetch user status:', e)
      if (e.status === 401) {
        logout()
      }
    }
  }, [setUserStatus])

  const login = useCallback(async (params: LoginParams) => {
    setLoading(true)
    setError(null)
    try {
      const res = await authService.login(params)
      setAuth(res.userInfo, res.token)
      await fetchStatus()
      toast.success('Login successful')
      navigate('/')
    } catch (e: any) {
      const msg = e.message || 'Login failed'
      setError(msg)
      toast.error(msg)
      throw e
    } finally {
      setLoading(false)
    }
  }, [fetchStatus, navigate, setAuth])

  const register = useCallback(async (params: RegisterParams) => {
    setLoading(true)
    setError(null)
    try {
      await authService.register(params)
      toast.success('Registration successful, please log in')
      navigate('/login')
    } catch (e: any) {
      const msg = e.message || 'Registration failed'
      setError(msg)
      toast.error(msg)
      throw e
    } finally {
      setLoading(false)
    }
  }, [navigate])

  const logout = useCallback(async () => {
    await authService.logout()
    setAuth(null, null)
    setUserStatus(null)
    navigate('/login')
    toast.success('Logged out successfully')
  }, [navigate, setAuth, setUserStatus])

  const quota = useMemo(() => {
    if (!userStatus) return { used: 0, limit: 3, remaining: 3 }
    const status = userStatus
    return {
      used: status.totalDrawsToday,
      limit: status.userType === 1 ? -1 : 3,
      remaining: status.remainingFreeDraws,
    }
  }, [userStatus])

  const canDraw = useMemo(() => {
    if (!userStatus) return false
    if (userStatus.userType === 1) return true // Premium
    return userStatus.remainingFreeDraws > 0
  }, [userStatus])

  return {
    loading,
    error,
    isLoggedIn,
    isPremium,
    user,
    token,
    userStatus,
    quota,
    canDraw,
    login,
    register,
    logout,
    fetchStatus,
    setAuth,
  }
}
