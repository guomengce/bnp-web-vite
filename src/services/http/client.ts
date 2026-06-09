import { appEnv } from '@config/env'
import { useSessionStore } from '@stores/session'

export type RequestOptions = RequestInit & {
  params?: Record<string, string | number | boolean | undefined>
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

const buildUrl = (path: string, params?: RequestOptions['params']) => {
  const baseUrl = appEnv.apiBaseUrl.replace(/\/$/, '')
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`
  const searchParams = new URLSearchParams()

  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined) {
      searchParams.set(key, String(value))
    }
  })

  const query = searchParams.toString()

  return query ? `${url}?${query}` : url
}

const request = async <T>(path: string, options: RequestOptions = {}) => {
  const session = useSessionStore()
  const { params, headers, ...requestOptions } = options
  const response = await fetch(buildUrl(path, params), {
    ...requestOptions,
    headers: {
      'Content-Type': 'application/json',
      ...(session.state.token ? { Authorization: `Bearer ${session.state.token}` } : {}),
      ...headers,
    },
  })

  if (!response.ok) {
    throw new ApiError(response.statusText || '请求失败', response.status)
  }

  return response.json() as Promise<T>
}

export const httpClient = {
  get: <T>(path: string, options: RequestOptions = {}) =>
    request<T>(path, {
      ...options,
      method: 'GET',
    }),
  post: <T>(path: string, body?: unknown, options: RequestOptions = {}) =>
    request<T>(path, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    }),
}
