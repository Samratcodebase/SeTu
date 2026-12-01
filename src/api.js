import axios from 'axios'

const configuredBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const hasV1Prefix = configuredBase.endsWith('/api/v1')
const API_ROOT = hasV1Prefix ? configuredBase.slice(0, -'/api/v1'.length) : configuredBase
const API_BASE = hasV1Prefix ? configuredBase : `${configuredBase}/api/v1`
const inFlightGetRequests = new Map()

export class ApiError extends Error {
  constructor(message, code, status, details) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
  }
}

export function getStoredToken() {
  return localStorage.getItem('cybersetu_token')
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('cybersetu_user'))
  } catch {
    return null
  }
}

export function storeAuth({ user, token }) {
  localStorage.setItem('cybersetu_token', token)
  localStorage.setItem('cybersetu_user', JSON.stringify(user))
  return user
}

export function clearAuth() {
  localStorage.removeItem('cybersetu_token')
  localStorage.removeItem('cybersetu_user')
}

export function api(path, options = {}) {
  const token = getStoredToken()
  const headers = new Headers(options.headers || {})
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const requestUrl = path === '/health'
    ? `${API_ROOT}/health`
    : `${API_BASE}${path.startsWith('/api/v1/') ? path.slice('/api/v1'.length) : path}`
  const method = (options.method || 'GET').toUpperCase()
  const requestKey = `${requestUrl}:${token || ''}`
  if (method === 'GET' && inFlightGetRequests.has(requestKey)) {
    return inFlightGetRequests.get(requestKey)
  }

  const request = (async () => {
    try {
      const response = await axios.request({
        url: requestUrl,
        method,
        headers: Object.fromEntries(headers.entries()),
        data: options.body,
      })
      return path === '/health' ? response.data : response.data?.data
    } catch (error) {
      if (!axios.isAxiosError(error) || !error.response) throw error

      const apiError = error.response.data?.error
      if (error.response.status === 401 && ['UNAUTHENTICATED', 'INVALID_TOKEN'].includes(apiError?.code)) {
        clearAuth()
        window.dispatchEvent(new Event('cybersetu:unauthorized'))
      }
      throw new ApiError(
        apiError?.message || 'The server could not complete this request.',
        apiError?.code,
        error.response.status,
        apiError?.details,
      )
    }
  })()

  if (method === 'GET') {
    inFlightGetRequests.set(requestKey, request)
    request.then(
      () => {
        if (inFlightGetRequests.get(requestKey) === request) inFlightGetRequests.delete(requestKey)
      },
      () => {
        if (inFlightGetRequests.get(requestKey) === request) inFlightGetRequests.delete(requestKey)
      },
    )
  }

  return request
}

export const health = () => api('/health')

export const register = body => api('/api/v1/auth/register', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const login = body => api('/api/v1/auth/login', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const analyzeScam = body => api('/api/v1/scams/analyze', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const analyzeScamMessage = body => api('/api/v1/scams/messages', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const checkScamUrl = body => api('/api/v1/scams/check-url', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const analyzeScamCall = body => api('/api/v1/scams/calls', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const analyzeScamPayment = body => api('/api/v1/scams/payments', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const getScamGuidance = ({ topic, language }) => {
  const params = new URLSearchParams({ topic, language })
  return api(`/api/v1/scams/guidance?${params}`)
}

export const getMyScamReports = () => api('/api/v1/scams/my-reports')

export const getSchemes = ({ q, category } = {}) => {
  const params = new URLSearchParams()
  if (q?.trim()) params.set('q', q.trim())
  if (category && category !== 'All') params.set('category', category)
  return api(`/api/v1/schemes${params.size ? `?${params}` : ''}`)
}

export const getScheme = id => api(`/api/v1/schemes/${encodeURIComponent(id)}`)

export const getDocumentChecklist = schemeId =>
  api(`/api/v1/documents/checklist/${encodeURIComponent(schemeId)}`)

export const explainDocument = body => api('/api/v1/documents/explain', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const askAssistant = body => api('/api/v1/assistant/ask', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const createHelpRequest = body => api('/api/v1/help-requests', {
  method: 'POST',
  body: JSON.stringify(body),
})

export const getMyHelpRequests = () => api('/api/v1/help-requests/mine')

export const updateHelpRequestStatus = (id, body) =>
  api(`/api/v1/help-requests/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })

export const getDashboardSummary = () => api('/api/v1/dashboard/summary')
