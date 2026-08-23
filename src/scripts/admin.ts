/**
 * Admin panel runtime.
 * Talks to the Render API with a bearer token held in localStorage.
 */

import { createPostEditor } from './editor';

const API = document.getElementById('api-base')?.dataset.api ?? '';
const TOKEN_KEY = 'admin_token';

const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);
const $$ = <T extends HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

const token = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (v: string) => localStorage.setItem(TOKEN_KEY, v),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/* ── Toast ─────────────────────────────────────────────────────── */
function toast(message: string, kind: 'ok' | 'error' = 'ok') {
  const el = $('#toast');
  if (!el) return;
  el.className =
    'fixed bottom-6 right-6 z-50 max-w-sm rounded-lg border px-4 py-3 font-mono text-xs ' +
    (kind === 'ok'
      ? 'border-border-strong bg-surface text-fg'
      : 'border-red-500/40 bg-red-500/10 text-red-400');
  el.textContent = message;
  el.hidden = false;
  window.setTimeout(() => (el.hidden = true), 3200);
}

/* ── Fetch wrapper ─────────────────────────────────────────────── */
async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const t = token.get();
  if (t) headers.set('authorization', `Bearer ${t}`);
  if (init.body && !(init.body instanceof FormData)) {
    headers.set('content-type', 'application/json');
  }

  const res = await fetch(`${API}${path}`, { ...init, headers });

  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    const message = (detail as any).error;

    // A 401 on the login route means the credentials were wrong, not that a
    // session lapsed — surface the server's own message instead of masking it.
    if (res.status === 401 && !path.startsWith('/api/auth/login')) {
      token.clear();
      showLogin();
      throw new Error(message || 'Session expired — sign in again.');
    }

    throw new Error(message || `Request failed (${res.status})`);
  }
  return res.status === 204 ? (null as T) : ((await res.json()) as T);
}

/* ── View switching ────────────────────────────────────────────── */
function showLogin() {
  $('#login-view')!.classList.remove('hidden');
  $('#admin-view')!.classList.add('hidden');
}

let postEditor: ReturnType<typeof createPostEditor> | null = null;

function ensureEditor() {
  if (postEditor) return postEditor;
  const mount = $('#editor-mount');
  const toolbar = $('#editor-toolbar');
  const output = $<HTMLTextAreaElement>('#editor-output');
  if (!mount || !toolbar || !output) return null;

  postEditor = createPostEditor({
    mount,
    toolbar,
    output,
    context: { api: API, token: token.get, notify: toast },
  });
  return postEditor;
}

function showAdmin() {
  $('#login-view')!.classList.add('hidden');
  $('#admin-view')!.classList.remove('hidden');
  ensureEditor();
  openTab(location.hash.replace('#', '') || 'messages');
  pingApi();
}

async function pingApi() {
  const badge = $('#api-status');
  if (!badge) return;
  badge.classList.remove('hidden');
  badge.textContent = 'checking API…';
  try {
    await api('/api/health');
    badge.textContent = 'API online';
  } catch {
    badge.textContent = 'API unreachable';
  }
}

/* ── Login ─────────────────────────────────────────────────────── */
$('#login-form')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const err = $('#login-error')!;
  err.classList.add('hidden');
  try {
    const data = await api<{ token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: $<HTMLInputElement>('#login-email')!.value.trim(),
        password: $<HTMLInputElement>('#login-password')!.value,
      }),
    });
    token.set(data.token);
    showAdmin();
  } catch (e) {
    err.textContent = (e as Error).message;
    err.classList.remove('hidden');
  }
});

$('#logout')?.addEventListener('click', () => {
  token.clear();
  showLogin();
});

/* ── Tabs ──────────────────────────────────────────────────────── */
const LOADERS: Record<string, () => void> = {
  messages: loadMessages,
  posts: loadPosts,
  projects: loadProjects,
  stats: loadStats,
  files: loadFiles,
};

function openTab(name: string) {
  const tab = LOADERS[name] ? name : 'messages';
  $$('.admin-tab').forEach((btn) =>
    btn.setAttribute('aria-selected', String(btn.dataset.tab === tab))
  );
  $$('.admin-panel').forEach((panel) =>
    panel.classList.toggle('hidden', panel.dataset.panel !== tab)
  );
  history.replaceState(null, '', `#${tab}`);
  LOADERS[tab]();
}

$$('.admin-tab').forEach((btn) =>
  btn.addEventListener('click', () => openTab(btn.dataset.tab!))
);

/* ── Generic form helpers ──────────────────────────────────────── */
function formValues(form: HTMLFormElement): Record<string, any> {
  const out: Record<string, any> = {};
  new FormData(form).forEach((value, key) => (out[key] = value));
  return out;
}

function fillForm(form: HTMLFormElement, data: Record<string, any>) {
  form.reset();
  Object.entries(data).forEach(([key, value]) => {
    const field = form.elements.namedItem(key) as HTMLInputElement | null;
    if (!field) return;
    field.value = Array.isArray(value) ? value.join(', ') : String(value ?? '');
  });
}

function rowShell(title: string, meta: string, id: string, kind: string) {
  return `
    <div class="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface px-5 py-4">
      <div class="min-w-0">
        <p class="truncate text-sm font-medium text-fg">${escapeHtml(title)}</p>
        <p class="mt-1 truncate font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-fg-subtle">${escapeHtml(meta)}</p>
      </div>
      <div class="flex shrink-0 gap-2">
        ${kind !== 'file' ? `<button data-edit="${kind}" data-id="${id}" class="rounded-lg border border-border px-3 py-1.5 font-mono text-xs text-fg-muted transition-colors hover:text-fg">Edit</button>` : ''}
        <button data-delete="${kind}" data-id="${id}" class="rounded-lg border border-border px-3 py-1.5 font-mono text-xs text-red-400 transition-colors hover:border-red-500/50">Delete</button>
      </div>
    </div>`;
}

function escapeHtml(value: string) {
  return String(value).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
  );
}

/* ── Messages (contact form submissions) ───────────────────────── */
const STATUSES = ['new', 'read', 'replied', 'archived'] as const;

function messageRow(m: any) {
  const when = new Date(m.createdAt).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  const isNew = m.status === 'new';

  return `
    <div class="rounded-xl border ${isNew ? 'border-accent/40' : 'border-border'} bg-surface p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="min-w-0">
          <a href="mailto:${escapeHtml(m.email)}" class="font-mono text-sm text-accent-fg hover:underline">${escapeHtml(m.email)}</a>
          ${m.emailVerified ? '<span title="Confirmed via an emailed code" class="ml-2 rounded border border-success/40 px-1.5 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.08em] text-success">verified</span>' : ''}
          <p class="mt-1 font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-fg-subtle">
            ${when}${m.phone ? ' · ' + escapeHtml(m.phone) : ''}
          </p>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          <select data-status data-id="${m._id}" class="rounded-lg border border-border bg-bg px-2 py-1 font-mono text-xs text-fg-muted">
            ${STATUSES.map((st) => `<option value="${st}"${m.status === st ? ' selected' : ''}>${st}</option>`).join('')}
          </select>
          <button data-delete="message" data-id="${m._id}" class="rounded-lg border border-border px-3 py-1.5 font-mono text-xs text-red-400 transition-colors hover:border-red-500/50">Delete</button>
        </div>
      </div>
      ${m.message ? `<p class="mt-4 whitespace-pre-wrap border-t border-border pt-4 text-sm leading-[1.7] text-fg-muted">${escapeHtml(m.message)}</p>` : ''}
    </div>`;
}

async function loadMessages() {
  const list = $('[data-list="message"]')!;
  list.innerHTML = '<p class="font-mono text-xs text-fg-subtle">Loading…</p>';
  try {
    const messages = await api<any[]>('/api/contacts');
    const unread = messages.filter((m) => m.status === 'new').length;
    const tab = $('.admin-tab[data-tab="messages"]');
    if (tab) tab.textContent = unread ? `messages (${unread})` : 'messages';

    list.innerHTML = messages.length
      ? messages.map(messageRow).join('')
      : '<p class="font-mono text-xs text-fg-subtle">No call requests yet.</p>';
  } catch (e) {
    list.innerHTML = `<p class="font-mono text-xs text-red-400">${escapeHtml((e as Error).message)}</p>`;
  }
}

/* ── Posts ─────────────────────────────────────────────────────── */
let posts: any[] = [];

async function loadPosts() {
  const list = $('[data-list="post"]')!;
  list.innerHTML = '<p class="font-mono text-xs text-fg-subtle">Loading…</p>';
  try {
    posts = await api<any[]>('/api/posts?all=1');
    list.innerHTML = posts.length
      ? posts
          .map((p) =>
            rowShell(
              p.title,
              `${p.category} · ${p.topic || '—'} · ${p.published === false ? 'DRAFT' : 'live'}`,
              p._id,
              'post'
            )
          )
          .join('')
      : '<p class="font-mono text-xs text-fg-subtle">No posts yet.</p>';
  } catch (e) {
    list.innerHTML = `<p class="font-mono text-xs text-red-400">${escapeHtml((e as Error).message)}</p>`;
  }
}

/* ── Projects ──────────────────────────────────────────────────── */
let projects: any[] = [];

async function loadProjects() {
  const list = $('[data-list="project"]')!;
  list.innerHTML = '<p class="font-mono text-xs text-fg-subtle">Loading…</p>';
  try {
    projects = await api<any[]>('/api/projects');
    list.innerHTML = projects.length
      ? projects
          .map((p) =>
            rowShell(
              p.title,
              `${p.featured === false ? 'archive' : 'featured'} · ${(p.stack || []).join(', ')}`,
              p._id,
              'project'
            )
          )
          .join('')
      : '<p class="font-mono text-xs text-fg-subtle">No projects yet.</p>';
  } catch (e) {
    list.innerHTML = `<p class="font-mono text-xs text-red-400">${escapeHtml((e as Error).message)}</p>`;
  }
}

/* ── Stats ─────────────────────────────────────────────────────── */
function statRow(stat: any = {}) {
  return `
    <div class="grid gap-3 rounded-lg border border-border bg-bg p-4 sm:grid-cols-[6rem_5rem_1fr_auto]" data-stat-row>
      <label class="field"><span>Value</span><input name="value" value="${escapeHtml(stat.value ?? '')}" /></label>
      <label class="field"><span>Suffix</span><input name="suffix" value="${escapeHtml(stat.suffix ?? '')}" /></label>
      <label class="field"><span>Label</span><input name="label" value="${escapeHtml(stat.label ?? '')}" /></label>
      <button type="button" data-remove-stat class="mt-6 h-9 rounded-lg border border-border px-3 font-mono text-xs text-red-400">Remove</button>
    </div>`;
}

async function loadStats() {
  const rows = $('[data-stats-rows]')!;
  rows.innerHTML = '<p class="font-mono text-xs text-fg-subtle">Loading…</p>';
  try {
    const stats = await api<any[]>('/api/stats');
    rows.innerHTML = (stats.length ? stats : [{}, {}, {}, {}]).map(statRow).join('');
  } catch (e) {
    rows.innerHTML = `<p class="font-mono text-xs text-red-400">${escapeHtml((e as Error).message)}</p>`;
  }
}

/* ── Files ─────────────────────────────────────────────────────── */
async function loadFiles() {
  const list = $('[data-list="file"]')!;
  list.innerHTML = '<p class="font-mono text-xs text-fg-subtle">Loading…</p>';
  try {
    const files = await api<any[]>('/api/files');
    list.innerHTML = files.length
      ? files
          .map((f) =>
            rowShell(
              f.title,
              `${f.category || 'Documents'} · ${(f.size / 1024 / 1024).toFixed(1)} MB`,
              f._id,
              'file'
            )
          )
          .join('')
      : '<p class="font-mono text-xs text-fg-subtle">No files uploaded yet.</p>';
  } catch (e) {
    list.innerHTML = `<p class="font-mono text-xs text-red-400">${escapeHtml((e as Error).message)}</p>`;
  }
}

/* ── Event delegation: new / edit / delete / cancel ────────────── */
document.addEventListener('click', async (event) => {
  const el = (event.target as HTMLElement).closest('button');
  if (!el) return;

  // New
  if (el.dataset.new) {
    const form = $<HTMLFormElement>(`[data-form="${el.dataset.new}"]`)!;
    form.reset();
    (form.elements.namedItem('_id') as HTMLInputElement).value = '';
    if (el.dataset.new === 'post') ensureEditor()?.clear();
    form.classList.remove('hidden');
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }

  // Refresh
  if (el.dataset.refresh) {
    LOADERS[el.dataset.refresh]();
    return;
  }

  // Cancel
  if (el.hasAttribute('data-cancel')) {
    el.closest('form')?.classList.add('hidden');
    return;
  }

  // Add / remove stat rows
  if (el.hasAttribute('data-add-stat')) {
    $('[data-stats-rows]')!.insertAdjacentHTML('beforeend', statRow());
    return;
  }
  if (el.hasAttribute('data-remove-stat')) {
    el.closest('[data-stat-row]')?.remove();
    return;
  }

  // Edit
  if (el.dataset.edit) {
    const kind = el.dataset.edit;
    const source = kind === 'post' ? posts : projects;
    const record = source.find((r) => r._id === el.dataset.id);
    if (!record) return;
    const form = $<HTMLFormElement>(`[data-form="${kind}"]`)!;
    fillForm(form, {
      ...record,
      date: record.date ? String(record.date).slice(0, 10) : '',
      published: String(record.published !== false),
      featured: String(record.featured !== false),
    });
    if (kind === 'post') ensureEditor()?.setContent(record.body || '');
    form.classList.remove('hidden');
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return;
  }

  // Delete
  if (el.dataset.delete) {
    const kind = el.dataset.delete;
    const endpoint = { post: 'posts', project: 'projects', file: 'files', message: 'contacts' }[kind]!;
    if (!confirm('Delete this permanently?')) return;
    try {
      await api(`/api/${endpoint}/${el.dataset.id}`, { method: 'DELETE' });
      toast('Deleted.');
      LOADERS[endpoint === 'contacts' ? 'messages' : endpoint]();
    } catch (e) {
      toast((e as Error).message, 'error');
    }
  }
});

document.addEventListener('change', async (event) => {
  const select = event.target as HTMLSelectElement;
  if (!select.hasAttribute?.('data-status')) return;
  try {
    await api(`/api/contacts/${select.dataset.id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: select.value }),
    });
    toast('Status updated.');
    loadMessages();
  } catch (e) {
    toast((e as Error).message, 'error');
  }
});

/* ── Submits ───────────────────────────────────────────────────── */
$('[data-form="post"]')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const values = formValues(form);
  const id = values._id;
  delete values._id;
  values.published = values.published === 'true';

  try {
    await api(`/api/posts${id ? `/${id}` : ''}`, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(values),
    });
    toast(id ? 'Post updated.' : 'Post created.');
    form.classList.add('hidden');
    ensureEditor()?.clear();
    loadPosts();
  } catch (e) {
    toast((e as Error).message, 'error');
  }
});

$('[data-form="project"]')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const values = formValues(form);
  const id = values._id;
  delete values._id;
  values.featured = values.featured === 'true';
  values.order = Number(values.order || 0);
  values.stack = String(values.stack || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  try {
    await api(`/api/projects${id ? `/${id}` : ''}`, {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(values),
    });
    toast(id ? 'Project updated.' : 'Project created.');
    form.classList.add('hidden');
    loadProjects();
  } catch (e) {
    toast((e as Error).message, 'error');
  }
});

$('[data-form="stats"]')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const stats = $$('[data-stat-row]')
    .map((row, order) => ({
      value: $<HTMLInputElement>('[name="value"]', row)!.value.trim(),
      suffix: $<HTMLInputElement>('[name="suffix"]', row)!.value.trim(),
      label: $<HTMLInputElement>('[name="label"]', row)!.value.trim(),
      order,
    }))
    .filter((s) => s.value || s.label);

  try {
    await api('/api/stats', { method: 'PUT', body: JSON.stringify({ stats }) });
    toast('Metrics saved.');
  } catch (e) {
    toast((e as Error).message, 'error');
  }
});

$('[data-form="file"]')?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const body = new FormData(form);

  try {
    await api('/api/files', { method: 'POST', body });
    toast('File uploaded.');
    form.reset();
    loadFiles();
  } catch (e) {
    toast((e as Error).message, 'error');
  }
});

/* ── Boot ──────────────────────────────────────────────────────── */
token.get() ? showAdmin() : showLogin();
