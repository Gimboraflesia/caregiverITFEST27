import { useEffect, type ReactNode } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router';
import { I18nProvider, useI18n, type TextKey } from './i18n/index.tsx';
import { AuthProvider, useAuth } from './lib/auth.tsx';
import { supabase } from './lib/supabase.ts';
import { ROUTES, type AppRoute } from './routes.ts';

function Guard({ roles, children }: { roles: AppRoute['roles']; children: ReactNode }) {
  const auth = useAuth();
  const { t } = useI18n();
  const { pathname, search } = useLocation();
  if (roles === 'public') return children;
  if (auth.status === 'loading') return null;
  if (auth.status === 'signedOut') return <Navigate to={`/auth?${new URLSearchParams({ mode: 'login', next: pathname + search })}`} replace />;
  if (roles && !roles.includes(auth.account.role)) return <p role="alert">{t('app.wrongRole')}</p>;
  return children;
}

/** Halaman sementara. Tiap rute diganti halaman aslinya setelah arah desain disepakati. */
function Placeholder({ title }: { title: TextKey }) {
  const { t, language, setLanguage } = useI18n();
  useEffect(() => { document.title = `${t(title)} · CareConnect`; }, [t, title]);
  return (
    <main>
      <button type="button" onClick={() => setLanguage(language === 'id' ? 'en' : 'id')}>{t('app.switchLanguage')}</button>
      <h1>{t(title)}</h1>
      <p>{t('app.inProgress')}</p>
      {!supabase && <p>{t('app.notConnected')}</p>}
    </main>
  );
}

export function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <HashRouter>
          <Routes>
            {ROUTES.map(({ path, title, roles }) => <Route key={path} path={path} element={<Guard roles={roles}><Placeholder title={title} /></Guard>} />)}
            <Route path="*" element={<Placeholder title="nav.notFound" />} />
          </Routes>
        </HashRouter>
      </AuthProvider>
    </I18nProvider>
  );
}
