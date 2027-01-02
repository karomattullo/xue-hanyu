import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { sb, unwrap, type Session } from './supabase';
import { setLang } from './i18n';
import { config } from './config';
import type { Level, Profile, Settings, Stats } from '../types';

export interface Me { profile: Profile; settings: Settings; stats: Stats; role: 'student' | 'super_admin'; level: Level | null; premiumUntil: string | null }
interface AuthCtx { ready: boolean; session: Session | null; me: Me | null; isAdmin: boolean; isPremium: boolean; recovery: boolean; authError: string | null; reload: () => Promise<void>; signOut: () => Promise<void> }
const Ctx = createContext<AuthCtx>(null as never);
export const useAuth = () => useContext(Ctx);

export interface Capabilities { converter: boolean; push: boolean }
const NONE: Capabilities = { converter: false, push: false };
let capsPromise: Promise<Capabilities> | null = null;
export function useCapabilities(): Capabilities {
  const [c, setC] = useState<Capabilities>(NONE);
  useEffect(() => {
    capsPromise ??= fetch(config.url + '/functions/v1/capabilities', { headers: { apikey: config.anonKey } }).then((r) => (r.ok ? r.json() : NONE)).catch(() => NONE);
    capsPromise.then(setC);
  }, []);
  return c;
}

async function loadMe(uid: string): Promise<Me | null> {
  // Only the three identity records are required to enter the learning app.
  // Entitlements and level metadata are optional: a policy/schema issue in one must not block every student.
  const [profile, settings, stats] = await Promise.all([
    unwrap(sb.from<Profile>('profiles').select('*').eq('id', uid).maybeSingle()),
    unwrap(sb.from<Settings>('user_settings').select('*').eq('user_id', uid).maybeSingle()),
    unwrap(sb.from<Stats>('user_stats').select('*').eq('user_id', uid).maybeSingle()),
  ]);
  if (!profile || !settings || !stats) return null;

  const optional = async <T,>(label: string, request: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T | null> => {
    try { return await unwrap(request); }
    catch (error) { console.warn(`HanYu optional profile data unavailable (${label}):`, error); return null; }
  };
  const [role, state, subs] = await Promise.all([
    optional('role', sb.from<{ role: 'student' | 'super_admin' }>('user_roles').select('role').eq('user_id', uid).maybeSingle()),
    optional('level state', sb.from<{ current_level_id: string }>('student_level_state').select('current_level_id').eq('user_id', uid).maybeSingle()),
    optional('subscription', sb.from<{ starts_at: string; ends_at: string }[]>('subscriptions').select('starts_at,ends_at').eq('user_id', uid).eq('status', 'active').lte('starts_at', new Date().toISOString()).gt('ends_at', new Date().toISOString()).order('ends_at', { ascending: false }).limit(1)),
  ]);
  const level = state ? await optional('level', sb.from<Level>('hsk_levels').select('*').eq('id', state.current_level_id).maybeSingle()) : null;
  return { profile, settings, stats, role: role?.role ?? 'student', level, premiumUntil: subs?.[0]?.ends_at ?? null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [ready, setReady] = useState(false);
  const [recovery, setRecovery] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const loadVersion = useRef(0);

  const load = useCallback(async () => {
    const version = ++loadVersion.current;
    const s = sb.session();
    if (!s) {
      if (version === loadVersion.current) { setMe(null); setAuthError(null); }
      return;
    }
    setAuthError(null);
    try {
      // Ignore stale responses when auth changes or a newer profile refresh has started.
      const m = await loadMe(s.user.id);
      if (version !== loadVersion.current || sb.session()?.user.id !== s.user.id) return;
      if (!m) throw new Error('PROFILE_SETUP_INCOMPLETE');
      setMe(m);
      setLang(m.settings.ui_language);
      void sb.rpc('claim_daily_login_bonus').catch((error) => console.warn('Daily login bonus was not claimed:', error));
    } catch (error) {
      if (version !== loadVersion.current || sb.session()?.user.id !== s.user.id) return;
      console.error('HanYu profile load failed:', error);
      setMe(null);
      setAuthError(error instanceof Error ? error.message : 'PROFILE_LOAD_FAILED');
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      let timeoutId: ReturnType<typeof setTimeout> | undefined;
      const deadline = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => reject(new Error('AUTH_STARTUP_TIMEOUT')), 15000);
      });
      try {
        const initialize = async () => {
          const r = await sb.auth.init();
          if (!alive) return;
          setRecovery(r.recovery);
          setSession(sb.session());
          await load();
        };
        // Bound the complete auth + profile bootstrap. A stalled Supabase request must not
        // leave every protected route on an endless Loading screen.
        await Promise.race([initialize(), deadline]);
      } catch (error) {
        console.error('HanYu auth initialization failed:', error);
        if (alive) {
          setSession(sb.session());
          setMe(null);
          setAuthError(error instanceof Error ? error.message : 'AUTH_INITIALIZATION_FAILED');
        }
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
        if (alive) setReady(true);
      }
    })();
    // re-check entitlements regularly so an expired subscription locks the UI quickly (the server already enforces it on every request)
    const timer = setInterval(() => { if (sb.session()) load(); }, 5 * 60 * 1000);
    const onVis = () => { if (document.visibilityState === 'visible' && sb.session()) load(); };
    document.addEventListener('visibilitychange', onVis);
    const off = sb.onAuthChange(async (s) => { setSession(s); if (s) await load(); else { ++loadVersion.current; setMe(null); setAuthError(null); } });
    return () => { alive = false; off(); clearInterval(timer); document.removeEventListener('visibilitychange', onVis); };
  }, [load]);

  const value = useMemo<AuthCtx>(() => ({
    ready, session, me, recovery, authError, isAdmin: me?.role === 'super_admin', isPremium: (!!me?.premiumUntil && new Date(me.premiumUntil).getTime() > Date.now()) || me?.role === 'super_admin',
    reload: load, signOut: async () => { await sb.auth.signOut(); },
  }), [ready, session, me, recovery, authError, load]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
