import api from './api'

export interface LoginParams {
  username: string
  email: string
  password: string
}

export interface RegisterParams {
  username: string
  password: string
  email: string
}

export interface UserInfo {
  id: number
  userType: number // 0-Regular user, 1-Premium user
  email: string
  username: string
}

export interface UserStatus {
  totalDrawsToday: number
  remainingFreeDraws: number
  userType: number // Regular=0, Premium=1
  membershipExpireAt: string | null
}

export const authService = {
  async login(params: LoginParams) {
    const data = await api.post<{ userInfo: UserInfo; token: string }>('/auth/login', params)
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.userInfo))
    return data
  },

  async register(params: RegisterParams) {
    const data = await api.post<{ id: number; userType: number; email: string; username: string }>('/auth/register', params)
    return data
  },

  async logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getStoredUser(): UserInfo | null {
    const raw = localStorage.getItem('user')
    if (!raw) return null
    try {
      return JSON.parse(raw) as UserInfo
    } catch {
      return null
    }
  },

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token')
  },

  isPremium(): boolean {
    const user = this.getStoredUser()
    return user?.userType === 1
  },
}

export const userService = {
  async getStatus(): Promise<UserStatus> {
    return api.get<UserStatus>('/user/status')
  },

  getRemainingQuota(): { used: number; limit: number; remaining: number } {
    const raw = localStorage.getItem('userStatus')
    if (!raw) return { used: 0, limit: 3, remaining: 3 }
    try {
      const status = JSON.parse(raw) as UserStatus
      return {
        used: status.totalDrawsToday,
        limit: status.userType === 1 ? -1 : 3,
        remaining: status.remainingFreeDraws,
      }
    } catch {
      return { used: 0, limit: 3, remaining: 3 }
    }
  },
}
