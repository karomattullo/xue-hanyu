import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2';

const allowed = (Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map((s) => s.trim()).filter(Boolean);

export function isAllowedOrigin(origin: string, origins: string[], env = ''): boolean {
  if (!origin) return true;
  return origins.includes(origin) || (origins.length === 0 && env === 'local');
}

const securityHeaders = {
  'cache-control': 'no-store, max-age=0',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'cross-origin-resource-policy': 'same-site',
};

export function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('origin') ?? '';
  const ok = isAllowedOrigin(origin, allowed, Deno.env.get('ENV') ?? '');
  return {
    ...securityHeaders,
    ...(ok && origin ? { 'access-control-allow-origin': origin } : {}),
    'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
    'access-control-allow-methods': 'POST, GET, OPTIONS',
    'access-control-max-age': '600',
    vary: 'origin',
  };
}

export function json(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders(req), 'content-type': 'application/json; charset=utf-8' } });
}

export const preflight = (req: Request) => {
  const origin = req.headers.get('origin') ?? '';
  if (!isAllowedOrigin(origin, allowed, Deno.env.get('ENV') ?? '')) {
    return new Response('origin not allowed', { status: 403, headers: securityHeaders });
  }
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(req) });
  return null;
};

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
  const route = new URL(req.url).pathname;
  const { data: allowed, error: limitError } = await adminClient().rpc('hit_rate_limit', {
    p_key: 'edge:' + route + ':' + data.user.id,
    p_max: 90,
    p_window_seconds: 60,
  });
  if (limitError) return json(req, { error: 'RATE_LIMIT_CHECK_UNAVAILABLE' }, 503);
  if (allowed !== true) return json(req, { error: 'RATE_LIMITED' }, 429);
  return { user: data.user, db };
}

export async function requireAdmin(req: Request): Promise<{ user: User; db: SupabaseClient } | Response> {
  const r = await requireUser(req);
  if (r instanceof Response) return r;
  const { data, error } = await r.db.from('user_roles').select('role').eq('user_id', r.user.id).maybeSingle();
  if (error || data?.role !== 'super_admin') return json(req, { error: 'FORBIDDEN' }, 403);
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
