import type { RootState } from '../store';

let getStateRef: (() => RootState) | null = null;
let onUnauthorizedRef: (() => void) | null = null;

export function bindStore(getState: () => RootState, onUnauthorized: () => void) {
  getStateRef = getState;
  onUnauthorizedRef = onUnauthorized;
}

const BASE_URL = 'https://api.devpunya.com';
const DEBUG_HTTP = true; // set to false to silence request/response logs

function safeStringify(obj: any, max = 4000) {
  try {
    const str = typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2);
    return str.length > max ? str.slice(0, max) + '…' : str;
  } catch {
    return '[unserializable]';
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
};

export async function request(path: string, opts: Options = {}) {
  const state = getStateRef?.();
  const token = state?.auth.token;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(opts.headers || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const url = `${BASE_URL}${path}`;

  // Log outgoing request (without leaking Authorization)
  if (DEBUG_HTTP) {
    const bodyPreview = opts.body ? safeStringify(opts.body) : undefined;
    console.log('[HTTP] →', (opts.method || 'GET'), url);
    if (bodyPreview) console.log('[HTTP] body:', bodyPreview);
  }

  const res = await fetch(url, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });

  if (res.status === 401) {
    onUnauthorizedRef?.();
    throw new Error('Unauthorized');
  }

  // Try to parse JSON when appropriate, but safely handle HTML/plain responses
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  let data: any = null;
  let rawText: string | null = null;
  if (contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch (e) {
      // Fallback to text if JSON parsing fails
      try { rawText = await res.text(); } catch {}
      data = rawText ? { raw: rawText } : null;
    }
  } else {
    try { rawText = await res.text(); } catch {}
    if (rawText) {
      try { data = JSON.parse(rawText); } catch { data = { raw: rawText }; }
    }
  }

  if (DEBUG_HTTP) {
    const preview = data != null ? safeStringify(data) : (rawText ? safeStringify(rawText) : undefined);
    console.log('[HTTP] ←', res.status, res.ok ? 'OK' : 'ERROR', url);
    if (preview) console.log('[HTTP] response:', preview);
  }

  if (!res.ok) {
    let detail: string | undefined;
    if (typeof (data?.error) === 'string') detail = data.error;
    else if (data?.error) {
      try { detail = JSON.stringify(data.error); } catch { detail = String(data.error); }
    }
    const msg = detail || (data && (data.msg as string)) || (rawText ? rawText.slice(0, 200) : `HTTP ${res.status}`);
    const e: any = new Error(msg);
    e.status = res.status;
    e.payload = data;
    throw e;
  }
  return data;
}
