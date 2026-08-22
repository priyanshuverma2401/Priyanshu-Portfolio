/**
 * API client for the Render-hosted backend.
 *
 * Render's free tier spins down after inactivity and can take ~50s to wake.
 * Every call is therefore time-boxed and falls back to the static content in
 * `src/data/site.ts`. A sleeping backend degrades the site to "slightly stale",
 * never to "broken".
 */

import { defaultProjects, defaultStats, defaultPosts } from '../data/site';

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

async function request<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return fallback;
    const data = (await res.json()) as T;
    // An empty collection from a fresh database should still show content.
    if (Array.isArray(data) && data.length === 0) return fallback;
    return data;
  } catch {
    // Timeout, cold start, network error, bad JSON — all handled the same way.
    return fallback;
  }
}

export const getProjects = () =>
  request<Project[]>('/api/projects', defaultProjects as unknown as Project[]);

export const getStats = () => request<Stat[]>('/api/stats', defaultStats as unknown as Stat[]);

export const getPosts = (category?: 'writeups' | 'learn') => {
  const fallback = (category
    ? defaultPosts.filter((p) => p.category === category)
    : defaultPosts) as unknown as Post[];
  return request<Post[]>(`/api/posts${category ? `?category=${category}` : ''}`, fallback);
};

export const getPost = (slug: string) => {
  const fallback = (defaultPosts.find((p) => p.slug === slug) ?? null) as Post | null;
  return request<Post | null>(`/api/posts/${slug}`, fallback);
};

export const getFiles = () => request<FileDoc[]>('/api/files', []);

export const fileDownloadUrl = (id: string) => `${API_BASE}/api/files/${id}/download`;

export const apiBase = API_BASE;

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
