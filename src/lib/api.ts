/**
 * API client for the Render-hosted backend.
 *
 * Render's free tier spins down after inactivity and can take ~50s to wake.
 * Every call is time-boxed and falls back to the static content in
 * `src/data/site.ts`. A sleeping backend degrades the site to "slightly
 * stale", never to "broken".
 *
 * Posts and files deliberately fall back to EMPTY, not to sample content —
 * those sections should show real published work or an honest empty state.
 */

import { defaultProjects, defaultStats } from '../data/site';

const API_BASE = (import.meta.env.PUBLIC_API_URL || 'http://localhost:8080').replace(/\/$/, '');
const TIMEOUT_MS = Number(import.meta.env.PUBLIC_API_TIMEOUT ?? 3000);

export interface Project {
  _id?: string;
  title: string;
  impact: string;
  stack: string[];
  metric?: string;
  featured?: boolean;
  order?: number;
}

export interface Stat {
  _id?: string;
  value: string;
  suffix?: string;
  label: string;
  order?: number;
}

export interface Post {
  _id?: string;
  slug: string;
  title: string;
  excerpt: string;
  body?: string;
  category: 'writeups' | 'learn';
  topic: string;
  readTime: string;
  date: string;
  published?: boolean;
  updatedAt?: string;
}

export interface FileDoc {
  _id: string;
  title: string;
  description?: string;
  filename: string;
  size: number;
  category?: string;
  uploadedAt: string;
}

async function request<T>(path: string, fallback: T, useFallbackWhenEmpty = false): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as T;
    if (useFallbackWhenEmpty && Array.isArray(data) && data.length === 0) return fallback;
    return data;
  } catch {
    // Timeout, cold start, network error, bad JSON — all handled the same way.
    return fallback;
  }
}

/** Résumé-derived projects stand in until the admin panel has its own. */
export const getProjects = () =>
  request<Project[]>('/api/projects', defaultProjects as unknown as Project[], true);

export const getStats = () =>
  request<Stat[]>('/api/stats', defaultStats as unknown as Stat[], true);

/** Empty means empty: only genuinely published posts ever appear. */
export const getPosts = (category?: 'writeups' | 'learn') =>
  request<Post[]>(`/api/posts${category ? `?category=${category}` : ''}`, []);

export const getPost = (slug: string) =>
  request<Post | null>(`/api/posts/${encodeURIComponent(slug)}`, null);

export const getFiles = () => request<FileDoc[]>('/api/files', []);

export const fileDownloadUrl = (id: string) => `${API_BASE}/api/files/${id}/download`;

export const apiBase = API_BASE;

/**
 * Submit a call request from /contact. Returns a user-facing error string.
 *
 * `accessToken` is the Supabase session from the emailed-code check. The
 * API reads the sender's address out of that token, so omitting it only works
 * against a backend with no SUPABASE_* configured.
 */
export async function submitContact(
  payload: {
    email: string;
    phone?: string;
    message?: string;
    website?: string;
  },
  accessToken?: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/contacts`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok) return { ok: true };
    const detail = await res.json().catch(() => ({}));
    return { ok: false, error: (detail as any).error || 'Could not send. Please try again.' };
  } catch {
    return { ok: false, error: 'Could not reach the server. Please email me directly.' };
  }
}

export function formatBytes(bytes: number): string {
  if (!bytes) return '—';
  const mb = bytes / 1024 / 1024;
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

export function formatDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}
