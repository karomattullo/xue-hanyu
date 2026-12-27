import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Switch, navigate, usePath, type RouteDef } from './lib/router';
import { AuthProvider, useAuth } from './lib/auth';
import { adminEnabled } from './lib/config';
import { Loading, Toaster, Card, LinkButton } from './components/ui';
import { StudentShell } from './app/chrome';
import { Forgot, Landing, Login, Register, ResetPassword } from './app/public';
import { studentRoutes } from './features/student-routes';
import { VerifyCertificate } from './features/certificates';

const Admin = lazy(() => import('./features/admin/index'));

function NotFound() {
  return <div className="grid min-h-[50vh] place-items-center p-6"><Card className="text-center"><div className="hanzi text-5xl text-royal">404</div><p className="my-3 text-slate-600">Page not found.</p><LinkButton to="/">Home</LinkButton></Card></div>;
}

function Guard({ role, children }: { role: 'student' | 'admin'; children: ReactNode }) {
  const { ready, session, me, isAdmin, recovery } = useAuth(); const path = usePath();
  useEffect(() => { if (ready && !session) navigate('/auth/login', { replace: true }); }, [ready, session, path]);
  if (!ready || (session && !me)) return <Loading />;
  if (!session) return null;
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
