// Minimal typed Supabase client (Auth/GoTrue, PostgREST, Storage, Edge Functions) built on fetch.
import { config } from './config';

export interface SbError { message: string; code?: string; status?: number }
export interface Res<T> { data: T | null; error: SbError | null; count?: number | null }
export interface Session { access_token: string; refresh_token: string; expires_at: number; user: SbUser }
export interface SbUser { id: string; email?: string; user_metadata?: Record<string, unknown> }

const KEY = 'hy.auth';
type Listener = (s: Session | null) => void;
const listeners = new Set<Listener>();
let session: Session | null = null;
let refreshing: Promise<Session | null> | null = null;

function save(s: Session | null) {
  session = s;
  try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch { /* storage unavailable */ }
  listeners.forEach((l) => l(s));
}
function normalize(j: any): Session | null {
  if (!j?.access_token) return null;
  return { access_token: j.access_token, refresh_token: j.refresh_token, user: j.user,
    expires_at: j.expires_at ?? Math.floor(Date.now() / 1000) + (j.expires_in ?? 3600) };
}
// Bound every Supabase network request so a stalled connection cannot leave the app on “Loading…” forever.
async function fetchWithTimeout(input: RequestInfo | URL, init: RequestInit = {}, timeoutMs = 12000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: init.signal ?? controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function raw(path: string, init: RequestInit & { token?: string | null } = {}): Promise<Response> {
  const headers: Record<string, string> = { apikey: config.anonKey, ...(init.headers as Record<string, string> | undefined) };
  headers.Authorization = 'Bearer ' + (init.token ?? session?.access_token ?? config.anonKey);
  return fetchWithTimeout(config.url + path, { ...init, headers });
}
async function errorOf(r: Response): Promise<SbError> {
  let b: any = null;
  try { b = await r.json(); } catch { /* not json */ }
  return { message: b?.message ?? b?.msg ?? b?.error_description ?? b?.error ?? r.statusText ?? 'Request failed', code: b?.code ?? b?.error_code ?? String(r.status), status: r.status };
}
async function fresh(): Promise<string | null> {
  if (!session) return null;
  if (session.expires_at - 30 > Date.now() / 1000) return session.access_token;
  refreshing ??= (async () => {
    const r = await fetchWithTimeout(config.url + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: config.anonKey, 'content-type': 'application/json' },
      body: JSON.stringify({ refresh_token: session!.refresh_token }) });
    if (!r.ok) { save(null); return null; }
    const s = normalize(await r.json()); save(s); return s;
  })().finally(() => { refreshing = null; });
  return (await refreshing)?.access_token ?? null;
}
const authed = async (path: string, init: RequestInit = {}) => { const token = await fresh(); return raw(path, { ...init, token: token ?? config.anonKey }); };

type Filter = string;
const enc = (v: unknown) => encodeURIComponent(String(v));

export class Query<T = any> implements PromiseLike<Res<T>> {
  private p: string[] = [];
  private method = 'GET';
  private body: unknown;
  private h: Record<string, string> = {};
  private mode: 'many' | 'single' | 'maybe' = 'many';
  private ret = false;
  constructor(private table: string) {}
  select(cols = '*', o?: { count?: 'exact'; head?: boolean }) {
    this.p = this.p.filter((x) => !x.startsWith('select='));
    this.p.push('select=' + enc(cols).replace(/%2C/g, ',').replace(/%28/g, '(').replace(/%29/g, ')').replace(/%2A/g, '*'));
    this.ret = true;
    if (o?.count) this.h.Prefer = 'count=exact';
    if (o?.head) this.method = 'HEAD';
    return this;
  }
  private f(col: string, op: string, v: unknown) { this.p.push(`${col}=${op}.${enc(v)}`); return this; }
  eq(c: string, v: unknown) { return this.f(c, 'eq', v); }
  neq(c: string, v: unknown) { return this.f(c, 'neq', v); }
  gt(c: string, v: unknown) { return this.f(c, 'gt', v); }
  gte(c: string, v: unknown) { return this.f(c, 'gte', v); }
  lt(c: string, v: unknown) { return this.f(c, 'lt', v); }
  lte(c: string, v: unknown) { return this.f(c, 'lte', v); }
  ilike(c: string, v: string) { return this.f(c, 'ilike', v); }
  is(c: string, v: null | boolean) { this.p.push(`${c}=is.${v}`); return this; }
  in(c: string, vs: unknown[]) { this.p.push(`${c}=in.(${vs.map((v) => enc(v)).join(',')})`); return this; }
  or(expr: Filter) { this.p.push('or=' + encodeURIComponent('(' + expr + ')')); return this; }
  match(o: Record<string, unknown>) { for (const [k, v] of Object.entries(o)) this.eq(k, v); return this; }
  order(c: string, o: { ascending?: boolean } = {}) { this.p.push(`order=${c}.${o.ascending === false ? 'desc' : 'asc'}`); return this; }
  limit(n: number) { this.p.push('limit=' + n); return this; }
  range(from: number, to: number) { this.p.push('offset=' + from, 'limit=' + (to - from + 1)); return this; }
  single() { this.mode = 'single'; return this; }
  maybeSingle() { this.mode = 'maybe'; return this; }
  insert(rows: object | object[]) { this.method = 'POST'; this.body = rows; return this; }
  upsert(rows: object | object[], o: { onConflict?: string } = {}) {
    this.method = 'POST'; this.body = rows; this.h.Prefer = 'resolution=merge-duplicates';
    if (o.onConflict) this.p.push('on_conflict=' + o.onConflict);
    return this;
  }
  update(patch: object) { this.method = 'PATCH'; this.body = patch; return this; }
  delete() { this.method = 'DELETE'; return this; }
  url(): string { return `/rest/v1/${this.table}${this.p.length ? '?' + this.p.join('&') : ''}`; }
  then<A = Res<T>, B = never>(ok?: ((v: Res<T>) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return this.run().then(ok, bad);
  }
  private async run(): Promise<Res<T>> {
    const headers: Record<string, string> = { ...this.h };
    const prefer: string[] = [];
    if (this.h.Prefer) prefer.push(this.h.Prefer);
    if (this.method !== 'GET' && this.method !== 'HEAD') prefer.push(this.ret ? 'return=representation' : 'return=minimal');
    if (prefer.length) headers.Prefer = prefer.join(',');
    if (this.body !== undefined) headers['content-type'] = 'application/json';
    if (this.mode === 'single') headers.Accept = 'application/vnd.pgrst.object+json';
    try {
      const r = await authed(this.url(), { method: this.method, headers, body: this.body === undefined ? undefined : JSON.stringify(this.body) });
      if (!r.ok) return { data: null, error: await errorOf(r) };
      const count = Number((r.headers.get('content-range') ?? '').split('/')[1]);
      const text = this.method === 'HEAD' || r.status === 204 ? '' : await r.text();
      let data: any = text ? JSON.parse(text) : null;
      if (this.mode === 'maybe') data = Array.isArray(data) ? (data[0] ?? null) : data;
      return { data, error: null, count: Number.isFinite(count) ? count : null };
    } catch (e) {
      return { data: null, error: { message: (e as Error).message || 'Network error', code: 'NETWORK' } };
    }
  }
}

export const sb = {
  session: () => session,
  onAuthChange(cb: Listener) { listeners.add(cb); return () => { listeners.delete(cb); }; },
  from: <T = any>(table: string) => new Query<T>(table),
  async rpc<T = any>(fn: string, args: object = {}): Promise<Res<T>> {
    try {
      const r = await authed('/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(args) });
      if (!r.ok) return { data: null, error: await errorOf(r) };
      const t = await r.text();
      return { data: t ? JSON.parse(t) : null, error: null };
    } catch (e) { return { data: null, error: { message: (e as Error).message, code: 'NETWORK' } }; }
  },
  auth: {
    init() {
      try { const s = localStorage.getItem(KEY); if (s) session = JSON.parse(s); } catch { session = null; }
      const m = typeof location !== 'undefined' && location.hash.match(/access_token=/) ? new URLSearchParams(location.hash.slice(1)) : null;
      if (m) {
        const s = normalize({ access_token: m.get('access_token'), refresh_token: m.get('refresh_token'), expires_in: Number(m.get('expires_in') ?? 3600), user: null });
        if (s) {
          const type = m.get('type');
          history.replaceState(null, '', location.pathname + location.search);
          session = s;
          return sb.auth.user().then((u) => { if (u) { s.user = u; save(s); } return { recovery: type === 'recovery' }; });
        }
      }
      return Promise.resolve({ recovery: false });
    },
    async user(): Promise<SbUser | null> {
      const r = await authed('/auth/v1/user'); return r.ok ? r.json() : null;
    },
    async signUp(email: string, password: string, displayName: string): Promise<Res<{ needsConfirmation: boolean }>> {
      const r = await raw('/auth/v1/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, token: config.anonKey,
        body: JSON.stringify({ email, password, data: { display_name: displayName } }) });
      if (!r.ok) return { data: null, error: await errorOf(r) };
      const s = normalize(await r.json());
      if (s) { save(s); return { data: { needsConfirmation: false }, error: null }; }
      return { data: { needsConfirmation: true }, error: null };
    },
    async signIn(email: string, password: string): Promise<Res<Session>> {
      const r = await raw('/auth/v1/token?grant_type=password', { method: 'POST', headers: { 'content-type': 'application/json' }, token: config.anonKey,
        body: JSON.stringify({ email, password }) });
      if (!r.ok) return { data: null, error: await errorOf(r) };
      const s = normalize(await r.json()); save(s); return { data: s, error: null };
    },
    async signOut() { try { await authed('/auth/v1/logout', { method: 'POST' }); } catch { /* offline */ } save(null); },
    async resetPassword(email: string, redirectTo: string): Promise<Res<true>> {
      const r = await raw('/auth/v1/recover?redirect_to=' + encodeURIComponent(redirectTo), { method: 'POST', headers: { 'content-type': 'application/json' }, token: config.anonKey, body: JSON.stringify({ email }) });
      return r.ok ? { data: true, error: null } : { data: null, error: await errorOf(r) };
    },
    async updatePassword(password: string): Promise<Res<true>> {
      const r = await authed('/auth/v1/user', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password }) });
      return r.ok ? { data: true, error: null } : { data: null, error: await errorOf(r) };
    },
  },
  storage: {
    async upload(bucket: string, path: string, file: Blob, upsert = false): Promise<Res<string>> {
      const r = await authed(`/storage/v1/object/${bucket}/${path}`, { method: 'POST', headers: { 'x-upsert': String(upsert), 'content-type': file.type || 'application/octet-stream' }, body: file });
      return r.ok ? { data: path, error: null } : { data: null, error: await errorOf(r) };
    },
    async signedUrl(bucket: string, path: string, expiresIn = 3600): Promise<Res<string>> {
      const r = await authed(`/storage/v1/object/sign/${bucket}/${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ expiresIn }) });
      if (!r.ok) return { data: null, error: await errorOf(r) };
      const j = await r.json();
      return { data: config.url + '/storage/v1' + j.signedURL, error: null };
    },
    async remove(bucket: string, paths: string[]): Promise<Res<true>> {
      const r = await authed(`/storage/v1/object/${bucket}`, { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prefixes: paths }) });
      return r.ok ? { data: true, error: null } : { data: null, error: await errorOf(r) };
    },
  },
  functions: {
    async invoke<T = any>(name: string, body: object = {}): Promise<Res<T>> {
      try {
        const r = await authed('/functions/v1/' + name, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
        const j = await r.json().catch(() => null);
        if (!r.ok) return { data: null, error: { message: j?.message ?? j?.error ?? r.statusText, code: j?.error ?? String(r.status), status: r.status } };
        return { data: j, error: null };
      } catch (e) { return { data: null, error: { message: (e as Error).message, code: 'NETWORK' } }; }
    },
  },
};

export async function unwrap<T>(p: PromiseLike<Res<T>>): Promise<T> {
  const { data, error } = await p;
  if (error) throw Object.assign(new Error(error.message), { code: error.code });
  return data as T;
}
