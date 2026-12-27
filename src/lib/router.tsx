import { createContext, useContext, useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  if (opts.replace) history.replaceState(null, '', to); else history.pushState(null, '', to);
  window.dispatchEvent(new Event('hy:nav'));
  window.scrollTo(0, 0);
}

function useLocation() {
  const [loc, setLoc] = useState(() => ({ path: location.pathname, search: location.search }));
  useEffect(() => {
    const on = () => setLoc({ path: location.pathname, search: location.search });
    window.addEventListener('popstate', on); window.addEventListener('hy:nav', on);
    return () => { window.removeEventListener('popstate', on); window.removeEventListener('hy:nav', on); };
  }, []);
  return loc;
}
export const usePath = () => useLocation().path;
export function useSearchParams(): URLSearchParams { return new URLSearchParams(useLocation().search); }

export type Params = Record<string, string>;
/** Matches '/a/:id/b' and trailing '/*' wildcards. Returns params or null. */
export function matchPath(pattern: string, path: string): Params | null {
  const norm = (s: string) => s.replace(/\/+$/, '') || '/';
  const pp = norm(pattern).split('/'); const parts = norm(path).split('/');
  const params: Params = {};
  for (let i = 0; i < pp.length; i++) {
    const seg = pp[i]!;
    if (seg === '*') return params;
    if (parts[i] === undefined) return null;
    if (seg.startsWith(':')) params[seg.slice(1)] = decodeURIComponent(parts[i]!);
    else if (seg !== parts[i]) return null;
  }
  return pp.length === parts.length ? params : null;
}

const ParamsCtx = createContext<Params>({});
export const useParams = () => useContext(ParamsCtx);

export interface RouteDef { path: string; render: (p: Params) => ReactNode }
export function Switch({ routes, fallback }: { routes: RouteDef[]; fallback: ReactNode }) {
  const path = usePath();
  for (const r of routes) {
    const p = matchPath(r.path, path);
    if (p) return <ParamsCtx.Provider value={p}>{r.render(p)}</ParamsCtx.Provider>;
  }
  return <>{fallback}</>;
}

export function Link({ to, children, className, onClick, ...rest }: { to: string; children: ReactNode; className?: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  return (
    <a href={to} className={className} {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || rest.target === '_blank') return;
        e.preventDefault(); navigate(to);
      }}>{children}</a>
  );
}
