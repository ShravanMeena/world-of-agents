import { request } from './client';

// Step 1 / 2 / 3 share same endpoint; backend merges partials
export type AstroProfileBody = Partial<{
  // Step 1
  date_of_birth: string; // DD-MM-YYYY
  time_of_birth: string; // HH:MM:SS AM/PM
  place_of_birth: string;
  place_of_birth_latitude: number;
  place_of_birth_longitude: number;
  sun_sign: string;
  language_preference: string;
  fcm: string;
  // Step 2
  astro_practices: string[];
  personal_interests: string[];
  charts_horoscope_interests: string[];
  // Step 3
  problems_category: string[];
  problem_brief: string;
  user_wish: string;
}>;

function sanitize(body: Record<string, any>) {
  const out: Record<string, any> = {};
  Object.entries(body).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    if (typeof v === 'string' && v.trim() === '') return;
    if (Array.isArray(v) && v.length === 0) return;
    out[k] = v;
  });
  return out;
}

export async function postAstroProfile(body: AstroProfileBody) {
  return request('/api/v1/profile/astroProfile', {
    method: 'POST',
    body: sanitize(body as any),
  });
}

export async function getProfile() {
  return request('/api/v1/profile', { method: 'GET' });
}
