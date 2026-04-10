const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

let memoryToken: string | null = null

export function setToken(token: string | null) {
  memoryToken = token
}

function getAccessToken(): string | null {
  if (memoryToken) return memoryToken
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(/(?:^|; )accessToken=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}

function buildHeaders(options: RequestInit = {}): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  const token = getAccessToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: buildHeaders(options),
  })

  if (response.status === 401 && !endpoint.includes('/auth/')) {
    const refreshResponse = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })

    if (refreshResponse.ok) {
      const data = await refreshResponse.json()
      if (data.accessToken) {
        setToken(data.accessToken)
      }

      const retryResponse = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        credentials: 'include',
        headers: buildHeaders(options),
      })

      if (!retryResponse.ok) {
        const error = await retryResponse.json().catch(() => ({}))
        throw new Error(error.message || 'Ошибка запроса')
      }

      return retryResponse.json()
    }

    throw new Error('Сессия истекла, войдите заново')
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || 'Ошибка запроса')
  }

  return response.json()
}
