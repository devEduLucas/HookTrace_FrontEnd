export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1').replace(/\/$/, '');

const ACCESS_TOKEN_KEY = 'hooktrace.accessToken';
const REFRESH_TOKEN_KEY = 'hooktrace.refreshToken';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface TokenResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  refreshToken: string;
  refreshExpiresIn: number;
}

export interface Endpoint {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
  destinationUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatedEndpoint {
  id: number;
  name: string;
  description: string | null;
  active: boolean;
  captureUrl: string;
  createdAt: string;
}

export interface ReplaySummary {
  id: number;
  eventId: number;
  destinationUrl: string;
  responseStatus: number | null;
  responseBodyLength: number;
  responseBodyTruncated: boolean;
  durationMs: number;
  successful: boolean;
  errorCode: string | null;
  attemptedAt: string;
}

export interface EventSummary {
  id: number;
  endpointId: number;
  endpointName: string;
  httpMethod: string;
  contentType: string | null;
  contentLength: number;
  receivedAt: string;
}

export interface EventPage {
  content: EventSummary[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface EventDetail {
  id: number;
  endpointId: number;
  httpMethod: string;
  headers: Record<string, string[]>;
  rawQueryString: string | null;
  contentType: string | null;
  contentLength: number;
  payloadBase64: string;
  receivedAt: string;
}

export interface ReplayAttempt {
  id: number;
  eventId: number;
  destinationUrl: string;
  responseStatus: number | null;
  responseHeaders: Record<string, string[]>;
  responseBodyBase64: string | null;
  responseBodyLength: number;
  responseBodyTruncated: boolean;
  durationMs: number;
  successful: boolean;
  errorCode: string | null;
  errorMessage: string | null;
  attemptedAt: string;
}

export interface DashboardResponse {
  from: string;
  to: string;
  totals: {
    endpoints: number;
    events: number;
    replayAttempts: number;
    successfulReplays: number;
    failedReplays: number;
  };
  eventsByDay: Array<{ date: string; total: number }>;
  recentEvents: EventSummary[];
  recentReplays: Array<{
    id: number;
    eventId: number;
    responseStatus: number | null;
    durationMs: number;
    successful: boolean;
    errorCode: string | null;
    attemptedAt: string;
  }>;
}

export interface ApiError extends Error {
  status: number;
  retryAfter?: string | null;
}

export function hasSession(): boolean {
  return Boolean(sessionStorage.getItem(ACCESS_TOKEN_KEY) && sessionStorage.getItem(REFRESH_TOKEN_KEY));
}

export function clearSession(): void {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}

function saveTokens(tokens: TokenResponse): void {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  sessionStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

let refreshInFlight: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) return false;
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        if (!response.ok) {
          clearSession();
          return false;
        }
        const tokens = (await response.json()) as TokenResponse;
        saveTokens(tokens);
        return true;
      } catch {
        clearSession();
        return false;
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

async function request<T>(path: string, init: RequestInit = {}, allowRefresh = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  const accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);
  if (accessToken && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${accessToken}`);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    const error = new Error('Não foi possível conectar à API. Verifique a URL e a disponibilidade do servidor.') as ApiError;
    error.status = 0;
    throw error;
  }

  if (response.status === 401 && allowRefresh && !['/auth/login', '/auth/register', '/auth/refresh', '/auth/password/forgot', '/auth/password/reset'].includes(path)) {
    const refreshed = await refreshSession();
    if (refreshed) return request<T>(path, init, false);
    clearSession();
    window.dispatchEvent(new CustomEvent('hooktrace:session-expired'));
  }

  if (!response.ok) {
    let message = `A solicitação falhou (HTTP ${response.status}).`;
    try {
      const payload = (await response.json()) as { message?: string; error?: string };
      message = payload.message || payload.error || message;
    } catch {
      // Some HTTP errors have no JSON body.
    }
    const error = new Error(message) as ApiError;
    error.status = response.status;
    error.retryAfter = response.headers.get('Retry-After');
    throw error;
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

const json = (value: unknown): string => JSON.stringify(value);

export const api = {
  login: async (email: string, password: string) => {
    const tokens = await request<TokenResponse>('/auth/login', { method: 'POST', body: json({ email, password }) }, false);
    saveTokens(tokens);
    return tokens;
  },
  register: (name: string, email: string, password: string) =>
    request<User>('/auth/register', { method: 'POST', body: json({ name, email, password }) }, false),
  me: () => request<User>('/auth/me'),
  logout: async () => {
    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    try {
      if (refreshToken) await request<void>('/auth/logout', { method: 'POST', body: json({ refreshToken }) }, false);
    } finally {
      clearSession();
    }
  },
  forgotPassword: (email: string) =>
    request<{ message: string }>('/auth/password/forgot', { method: 'POST', body: json({ email }) }, false),
  resetPassword: (token: string, newPassword: string) =>
    request<void>('/auth/password/reset', { method: 'POST', body: json({ token, newPassword }) }, false),
  dashboard: (from?: string, to?: string) => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const query = params.toString();
    return request<DashboardResponse>(`/dashboard${query ? `?${query}` : ''}`);
  },
  endpoints: () => request<Endpoint[]>('/endpoints'),
  endpoint: (id: number) => request<Endpoint>(`/endpoints/${id}`),
  createEndpoint: (name: string, description: string) =>
    request<CreatedEndpoint>('/endpoints', { method: 'POST', body: json({ name, description }) }),
  updateEndpoint: (id: number, values: { name: string; description: string; active: boolean }) =>
    request<Endpoint>(`/endpoints/${id}`, { method: 'PUT', body: json(values) }),
  setDestination: (id: number, destinationUrl: string) =>
    request<Endpoint>(`/endpoints/${id}/destination`, { method: 'PUT', body: json({ destinationUrl }) }),
  clearDestination: (id: number) => request<Endpoint>(`/endpoints/${id}/destination`, { method: 'DELETE' }),
  rotateEndpointToken: (id: number) => request<CreatedEndpoint>(`/endpoints/${id}/rotate-token`, { method: 'POST' }),
  deleteEndpoint: (id: number) => request<void>(`/endpoints/${id}`, { method: 'DELETE' }),
  events: (filters: { page?: number; size?: number; endpointId?: number | 'all'; httpMethod?: string; from?: string; to?: string } = {}) => {
    const params = new URLSearchParams({ page: String(filters.page ?? 0), size: String(filters.size ?? 25) });
    if (filters.endpointId && filters.endpointId !== 'all') params.set('endpointId', String(filters.endpointId));
    if (filters.httpMethod) params.set('httpMethod', filters.httpMethod);
    if (filters.from) params.set('from', filters.from);
    if (filters.to) params.set('to', filters.to);
    return request<EventPage>(`/events?${params}`);
  },
  event: (id: number) => request<EventDetail>(`/events/${id}`),
  deleteEvent: (id: number) => request<void>(`/events/${id}`, { method: 'DELETE' }),
  replayEvent: (id: number, destinationUrl?: string) =>
    request<ReplayAttempt>(`/events/${id}/replay`, { method: 'POST', ...(destinationUrl ? { body: json({ destinationUrl }) } : {}) }),
  eventReplays: (id: number, page = 0) => request<{ content: ReplaySummary[]; page: number; size: number; totalElements: number; totalPages: number; hasNext: boolean }>(`/events/${id}/replays?page=${page}&size=25`),
  replay: (id: number) => request<ReplayAttempt>(`/replays/${id}`),
};

export function decodeBase64(value: string | null | undefined): Uint8Array {
  if (!value) return new Uint8Array();
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function decodePayload(value: string | null | undefined, contentType?: string | null): string {
  const bytes = decodeBase64(value);
  if (bytes.length === 0) return '(corpo vazio)';
  let decoded: string;
  try {
    decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    const hex = Array.from(bytes.slice(0, 256), (byte) => byte.toString(16).padStart(2, '0')).join(' ');
    return `Payload binário (${bytes.length} bytes)\n${hex}${bytes.length > 256 ? '\n…' : ''}`;
  }
  if (contentType?.includes('json')) {
    try { return JSON.stringify(JSON.parse(decoded), null, 2); } catch { return decoded; }
  }
  if (!contentType || contentType.startsWith('text/') || contentType.includes('xml') || contentType.includes('javascript') || contentType.includes('x-www-form-urlencoded')) return decoded;
  if (/^[\x09\x0A\x0D\x20-\x7E\u00A0-\u024F]*$/.test(decoded)) return decoded;
  const hex = Array.from(bytes.slice(0, 256), (byte) => byte.toString(16).padStart(2, '0')).join(' ');
  return `Payload binário (${bytes.length} bytes)\n${hex}${bytes.length > 256 ? '\n…' : ''}`;
}
