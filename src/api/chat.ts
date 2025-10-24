import { request } from './client';

type AskOpts = {
  provider?: 'google' | 'openai' | 'nova' | 'genvoy';
  model?: string;
  k?: number;
  auth?: boolean;
  use_retrieval?: boolean;
  persona_name?: string;
};

export async function askGita(question: string, opts: AskOpts = {}) {
  // Supports both auth and no-auth paths and retrieval flag
  const path = (opts.auth ? '/api/v1' : '/noauth-api/v1') + '/gita/agent/ask';
  const x = request(path, {
    method: 'POST',
    body: {
      question,
      provider: opts.provider || 'google',
      model: opts.model,
      k: opts.k ?? 5,
      use_retrieval: opts.use_retrieval ?? false,
    },
  });

  return x
}

export async function searchGita(q: string, k = 5) {
  const path = `/noauth-api/v1/gita/search?q=${encodeURIComponent(q)}&k=${k}`;
  return request(path, { method: 'GET' });
}

export async function askAiGirlfriend(message: string, opts: AskOpts = {}) {
  // New endpoints under /v1/gita/girlfriend/chat with both auth and no-auth
  const base = opts.auth ? '/api/v1' : '/noauth-api/v1';
  const path = `${base}/gita/girlfriend/chat`;
  return request(path, {
    method: 'POST',
    body: {
      message,
      provider: opts.provider || 'google',
      model: opts.model,
      persona_name: opts.persona_name || 'Ananya',
    },
  });
}
