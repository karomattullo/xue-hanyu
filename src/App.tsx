import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Switch, navigate, usePath, type RouteDef } from './lib/router';
import { AuthProvider, useAuth } from './lib/auth';
import { adminEnabled } from './lib/config';
import { Loading, Toaster, Card, LinkButton, Button } from './components/ui';
import { useT } from './lib/i18n';
import { StudentShell } from './app/chrome';
import { Forgot, Landing, Login, Register, ResetPassword } from './app/public';
import { studentRoutes } from './features/student-routes';
import { VerifyCertificate } from './features/certificates';

const Admin = lazy(() => import('./features/admin/index'));

function NotFound() {
  return <div className="grid min-h-[50vh] place-items-center p-6"><Card className="text-center"><div className="hanzi text-5xl text-royal">404</div><p className="my-3 text-slate-600">Page not found.</p><LinkButton to="/">Home</LinkButton></Card></div>;
}

function Guard({ role, children }: { role: 'student' | 'admin'; children: ReactNode }) {
  const { ready, session, me, isAdmin, recovery, reload, signOut } = useAuth(); const path = usePath();
  const t = useT();
  useEffect(() => { if (ready && !session) navigate('/auth/login', { replace: true }); }, [ready, session, path]);
  if (!ready) return <Loading />;
  if (!session) return null;
  if (!me) return <div className="grid min-h-[60vh] place-items-center p-5"><Card className="w-full max-w-md space-y-4 text-center"><div className="text-3xl">!</div><h1 className="text-lg font-semibold text-royal">{t('auth.loadError')}</h1><p className="text-sm text-slate-600">{t('auth.loadHelp')}</p><Button className="w-full" onClick={() => { void reload(); }}>{t('auth.tryAgain')}</Button><Button className="w-full" variant="secondary" onClick={() => { void signOut(); }}>{t('auth.signOut')}</Button></Card></div>;
  if (recovery) { navigate('/auth/reset', { replace: true }); return null; }
  if (role === 'admin' && (!isAdmin || !adminEnabled())) return <NotFound />;
  return <>{children}</>;
}

const top: RouteDef[] = [
  { path: '/', render: () => <Landing /> },
  { path: '/auth/login', render: () => <Login /> },
  { path: '/auth/register', render: () => <Register /> },
  { path: '/auth/forgot', render: () => <Forgot /> },
  { path: '/auth/reset', render: () => <ResetPassword /> },
  { path: '/verify', render: () => <VerifyCertificate /> },
  { path: '/verify/:code', render: () => <VerifyCertificate /> },
  { path: '/app/*', render: () => <Guard role="student"><StudentShell><Suspense fallback={<Loading />}><Switch routes={studentRoutes} fallback={<NotFound />} /></Suspense></StudentShell></Guard> },
  { path: '/admin/*', render: () => <Guard role="admin"><Suspense fallback={<Loading />}><Admin /></Suspense></Guard> },
];

export function App() {
  return <AuthProvider><Switch routes={top} fallback={<NotFound />} /><Toaster /></AuthProvider>;
}
