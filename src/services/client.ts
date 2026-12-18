import type { ApiResponse } from '@/types'

/**
 * Simulated transport for the frontend-only stage.
 *
 * Every service call goes through `request()` so that a future FastAPI
 * backend can replace this file without changes to components or hooks.
 */
const SIMULATED_LATENCY_MS = 280

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export const isMockTransport = API_BASE_URL === ''

export function request<T>(payload: T, options?: { latency?: number }): Promise<ApiResponse<T>> {
  const latency = options?.latency ?? SIMULATED_LATENCY_MS
  return new Promise((resolve) => {
    window.setTimeout(() => {
      resolve({
        data: payload,
        meta: {
          simulated: true,
          generated_at: new Date().toISOString(),
          total: Array.isArray(payload) ? payload.length : undefined,
        },
      })
    }, latency)
  })
}

export class ApiError extends Error {
  status: number

  constructor(message: string, status = 500) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}
