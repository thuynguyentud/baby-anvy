import { useCallback, useEffect, useState } from 'react';
import { HashRouter, Navigate, NavLink, Outlet, Route, Routes, useLocation } from 'react-router';
import { useLang, useTheme } from '../data/device';
import { CalendarScreen } from '../features/calendar/CalendarScreen';
import { HistoryScreen } from '../features/history/HistoryScreen';
import { SettingsSheet } from '../features/settings/SettingsSheet';
import { TodayScreen } from '../features/tracking/TodayScreen';
import { useMessages } from '../i18n';
import { common } from '../i18n/common';
import { Icon, ToastProvider, useToast } from '../ui';
import css from './app.module.css';
import { ErrorBoundary } from './ErrorBoundary';
import { Welcome } from './Welcome';

/** The hash keeps links working on GitHub Pages, which only knows index.html. */
export function App() {
  const [lang] = useLang();
  const [theme] = useTheme();
  const [welcome, setWelcome] = useState(true);
  const enter = useCallback(() => setWelcome(false), []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme;
  }, [lang, theme]);

  if (welcome) return <Welcome onDone={enter} />;
  return (
    <ErrorBoundary>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route element={<Frame />}>
              {/* Settings opens over Today; Today links to it with <Link to="/settings">. */}
              <Route path="/" element={<><TodayScreen /><Outlet /></>}>
                <Route path="settings" element={<SettingsSheet />} />
              </Route>
              <Route path="/calendar" element={<CalendarScreen />} />
              <Route path="/history" element={<HistoryScreen />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </ErrorBoundary>
  );
}

function Frame() {
  const t = useMessages(common);
  const { hide } = useToast();
  const { pathname } = useLocation();
  useEffect(hide, [pathname, hide]);
  return (
    <div className={css.frame}>
      <Outlet />
      <nav className={css.nav}>
        <NavLink to="/" end><Icon name="today" />{t.today}</NavLink>
        <NavLink to="/calendar"><Icon name="calendar" />{t.calendar}</NavLink>
        <NavLink to="/history"><Icon name="history" />{t.history}</NavLink>
      </nav>
    </div>
  );
}
