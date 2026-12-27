import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2';

const allowed = (Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map((s) => s.trim()).filter(Boolean);

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? '';
  const ok = allowed.includes(origin) || (allowed.length === 0 && Deno.env.get('ENV') === 'local');
  return {
    'access-control-allow-origin': ok ? origin : (allowed[0] ?? 'null'),
    'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
    'access-control-allow-methods': 'POST, GET, OPTIONS',
    vary: 'origin',
  };
}

export function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders(req), 'content-type': 'application/json' } });
}

export const preflight = (req: Request) => (req.method === 'OPTIONS' ? new Response(null, { status: 204, headers: corsHeaders(req) }) : null);

export function userClient(req: Request): SupabaseClient {
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  });
}
export const adminClient = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

/** Verifies the JWT and returns the user. The user id is NEVER taken from the request body. */
export async function requireUser(req: Request): Promise<{ user: User; db: SupabaseClient } | Response> {
  const db = userClient(req);
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) return json(req, { error: 'UNAUTHENTICATED' }, 401);
  return { user: data.user, db };
}

export async function requireAdmin(req: Request): Promise<{ user: User; db: SupabaseClient } | Response> {
  const r = await requireUser(req);
  if (r instanceof Response) return r;
  const { data } = await r.db.from('user_roles').select('role').eq('user_id', r.user.id).maybeSingle();
  if (data?.role !== 'super_admin') return json(req, { error: 'FORBIDDEN' }, 403);
  return r;
}

/** Premium is evaluated by the database on EVERY request (subscription dates), so expiry is effective immediately. */
export async function requirePremium(req: Request): Promise<{ user: User; db: SupabaseClient; ent: { premium: boolean; is_admin: boolean } } | Response> {
  const r = await requireUser(req);
  if (r instanceof Response) return r;
  const { data, error } = await r.db.rpc('my_entitlements');
  if (error) return json(req, { error: 'ENTITLEMENT_CHECK_FAILED' }, 503);
  if (!data?.premium) return json(req, { error: 'PREMIUM_REQUIRED', message: 'This feature is part of Premium.' }, 403);
  return { ...r, ent: data };
}

/** Per-user per-minute rate limit + platform-wide daily cap (protects the free provider quota). Returns a Response when blocked. */
export async function guard(req: Request, admin: SupabaseClient, userId: string, feature: string, perMinute = 10): Promise<Response | null> {
  const user = await admin.rpc('hit_rate_limit', { p_key: `u:${userId}:${feature}`, p_max: perMinute, p_window_seconds: 60 });
  if (user.error) return json(req, { error: 'RATE_LIMIT_UNAVAILABLE' }, 503);
  if (user.data === false) return json(req, { error: 'RATE_LIMITED', message: 'Too many requests. Please wait a minute.' }, 429);
  const { data: cap } = await admin.from('app_settings').select('value').eq('key', 'ai.global_daily_calls').maybeSingle();
  const day = new Date().toISOString().slice(0, 10);
  const g = await admin.rpc('hit_rate_limit', { p_key: `g:${day}`, p_max: Number(cap?.value ?? 400), p_window_seconds: 86400 });
  if (g.error) return json(req, { error: 'GLOBAL_RATE_LIMIT_UNAVAILABLE' }, 503);
  if (g.data === false) return json(req, { error: 'PLATFORM_DAILY_LIMIT', message: 'The AI service reached its daily capacity. It resets at 00:00 UTC.' }, 429);
  return null;
}

export async function setting<T = unknown>(admin: SupabaseClient, key: string, fallback: T): Promise<T> {
  const { data } = await admin.from('app_settings').select('value').eq('key', key).maybeSingle();
  return (data?.value ?? fallback) as T;
}
