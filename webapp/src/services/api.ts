// API Client using native fetch

// Simple fetch-based API client (no heavy axios dependency)
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  body?: unknown
  headers?: Record<string, string>
  params?: Record<string, string>
}

interface ApiResponse<T = unknown> {
  code: number
  data: T
  message: string
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  private getToken(): string | null {
    return localStorage.getItem('token')
  }

  private getTenantId(): string | null {
    return localStorage.getItem('tenantId') || 'default'
  }

  private generateSignature(timestamp: string): string {
    try {
      const token = this.getToken() || ''
      // Ensure we only encode characters that btoa supports
      const str = `${token}:${timestamp}`
      return btoa(unescape(encodeURIComponent(str))).slice(0, 16)
    } catch (e) {
      return timestamp.slice(-16)
    }
  }

  private buildHeaders(customHeaders?: Record<string, string>): Record<string, string> {
    const timestamp = Date.now().toString()
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...customHeaders,
    }

    const token = this.getToken()
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }

    const tenantId = this.getTenantId()
    if (tenantId) {
      headers['X-Tenant-ID'] = tenantId
    }

    headers['X-Timestamp'] = timestamp
    headers['X-Signature'] = this.generateSignature(timestamp)

    return headers
  }

  async request<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
    const { method = 'GET', body, headers: customHeaders, params } = options

    let url = `${this.baseUrl}${path}`
    if (params) {
      const searchParams = new URLSearchParams(params)
      url += `?${searchParams.toString()}`
    }

    const headers = this.buildHeaders(customHeaders)

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      })

      // Handle rate limiting
      if (response.status === 429) {
        throw new ApiError('Too many requests, please try again later', 429, 'RATE_LIMITED')
      }

      // Handle quota exceeded
      if (response.status === 403) {
        const data = await response.json().catch(() => null)
        if (data?.code === 'QUOTA_EXCEEDED') {
          throw new ApiError('Daily usage limit reached. Subscribe for unlimited access', 403, 'QUOTA_EXCEEDED')
        }
      }

      // Handle auth errors
      if (response.status === 401) {
        // Only redirect if we are not already on the login page
        if (!window.location.pathname.includes('/login')) {
          console.warn('Unauthorized request, clearing auth and redirecting to login...')
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          localStorage.removeItem('userStatus')
          // Use a small delay to allow the error to be caught if needed
          setTimeout(() => {
            window.location.href = '/login'
          }, 100)
        }
        throw new ApiError('Session expired, please log in again', 401, 'UNAUTHORIZED')
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new ApiError(
          errorData.message || `Request failed (${response.status})`,
          response.status,
          errorData.code
        )
      }

      const data: ApiResponse<T> = await response.json()
      return data.data
    } catch (error) {
      if (error instanceof ApiError) throw error
      throw new ApiError('Network error, please check your connection', 0, 'NETWORK_ERROR')
    }
  }

  get<T = unknown>(path: string, params?: Record<string, string>) {
    return this.request<T>(path, { method: 'GET', params })
  }

  post<T = unknown>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'POST', body })
  }

  put<T = unknown>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'PUT', body })
  }

  delete<T = unknown>(path: string) {
    return this.request<T>(path, { method: 'DELETE' })
  }
}

export class ApiError extends Error {
  status: number
  code: string

  constructor(message: string, status: number, code: string) {
    super(message)
    this.status = status
    this.code = code
    this.name = 'ApiError'
  }
}

export const api = new ApiClient(BASE_URL)
export default api
