interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  retries?: number;
  cache?: boolean;
  cacheTTL?: number;
  skipAuth?: boolean;
}

const requestCache = new Map<string, { data: any; timestamp: number }>();
const DEFAULT_CACHE_TTL = 60000;

interface RequestResponse<T = any> {
  data: T | null;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  ok: boolean;
}

interface RequestError extends Error {
  status?: number;
  statusText?: string;
  response?: RequestResponse;
  type: 'network' | 'timeout' | 'server' | 'client' | 'unknown';
}

function createError(message: string, type: RequestError['type'], response?: RequestResponse): RequestError {
  const error = new Error(message) as RequestError;
  error.type = type;
  if (response) {
    error.status = response.status;
    error.statusText = response.statusText;
    error.response = response;
  }
  return error;
}

function parseHeaders(headers: Headers): Record<string, string> {
  const result: Record<string, string> = {};
  headers.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

async function executeRequest<T>(url: string, options: RequestOptions): Promise<RequestResponse<T>> {
  const {
    method = 'GET',
    headers = {},
    body,
    timeout = 30000,
    skipAuth = false
  } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  let authToken = null;
  let csrfToken = null;
  if (!skipAuth) {
    try {
      const authStorage = localStorage.getItem('auth-storage');
      if (authStorage) {
        const parsed = JSON.parse(authStorage);
        authToken = parsed.state?.token || parsed.token;
        csrfToken = parsed.state?.csrfToken || parsed.csrfToken;
      }
    } catch {
      authToken = null;
      csrfToken = null;
    }
  }

  try {
    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(csrfToken && method !== 'GET' ? { 'X-CSRF-Token': csrfToken } : {}),
        ...headers
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      credentials: 'include'
    });

    clearTimeout(timeoutId);

    const responseHeaders = parseHeaders(response.headers);
    let data: T | null = null;

    try {
      const text = await response.text();
      if (text) {
        data = JSON.parse(text);
      }
    } catch {
      data = null;
    }

    if (!response.ok) {
      throw createError(
        `Request failed with status ${response.status}`,
        response.status >= 500 ? 'server' : 'client',
        { data, status: response.status, statusText: response.statusText, headers: responseHeaders, ok: false }
      );
    }

    return {
      data,
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
      ok: true
    };
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw createError('Request timed out', 'timeout');
    }

    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      throw createError('Network connection failed', 'network');
    }

    if (error instanceof Error && (error as RequestError).type) {
      throw error;
    }

    throw createError('Unknown request error', 'unknown');
  }
}

function getCacheKey(url: string, options: RequestOptions): string {
  return `${options.method || 'GET'}:${url}:${JSON.stringify(options.body || {})}`;
}

function getFromCache<T>(cacheKey: string, ttl: number): T | null {
  const cached = requestCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < ttl) {
    return cached.data as T;
  }
  if (cached) {
    requestCache.delete(cacheKey);
  }
  return null;
}

function setCache(cacheKey: string, data: any): void {
  requestCache.set(cacheKey, {
    data,
    timestamp: Date.now()
  });
}

export function clearCache(url?: string): void {
  if (url) {
    const keysToDelete: string[] = [];
    requestCache.forEach((_, key) => {
      if (key.includes(url)) {
        keysToDelete.push(key);
      }
    });
    keysToDelete.forEach(key => requestCache.delete(key));
  } else {
    requestCache.clear();
  }
}

export async function request<T = any>(url: string, options: RequestOptions = {}): Promise<RequestResponse<T>> {
  const { retries = 0, cache = false, cacheTTL = DEFAULT_CACHE_TTL, ...requestOptions } = options;
  const method = requestOptions.method || 'GET';
  
  if (cache && method === 'GET') {
    const cacheKey = getCacheKey(url, requestOptions);
    const cached = getFromCache<RequestResponse<T>>(cacheKey, cacheTTL);
    if (cached) {
      return cached;
    }
  }
  
  let attempt = 0;
  let lastError: RequestError | null = null;

  while (attempt <= retries) {
    try {
      if (attempt > 0) {
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
      const result = await executeRequest<T>(url, requestOptions);
      
      if (cache && method === 'GET') {
        const cacheKey = getCacheKey(url, requestOptions);
        setCache(cacheKey, result);
      }
      
      return result;
    } catch (error) {
      lastError = error as RequestError;
      if (attempt >= retries || !['network', 'timeout', 'server'].includes(lastError.type)) {
        throw lastError;
      }
      attempt++;
    }
  }

  throw lastError || createError('Unknown error', 'unknown');
}

export function get<T = any>(url: string, options: Omit<RequestOptions, 'method'> = {}): Promise<RequestResponse<T>> {
  return request<T>(url, { ...options, method: 'GET' });
}

export function post<T = any>(url: string, body?: any, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<RequestResponse<T>> {
  return request<T>(url, { ...options, method: 'POST', body });
}

export function put<T = any>(url: string, body?: any, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<RequestResponse<T>> {
  return request<T>(url, { ...options, method: 'PUT', body });
}

export function del<T = any>(url: string, options: Omit<RequestOptions, 'method'> = {}): Promise<RequestResponse<T>> {
  return request<T>(url, { ...options, method: 'DELETE' });
}

export type { RequestError, RequestResponse };