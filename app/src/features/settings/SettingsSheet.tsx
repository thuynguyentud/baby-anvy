import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { type Lang, useLang, useTheme } from '../../data/device';
import { type SyncStatus, useSync } from '../../data/sync';
import { timeOfDay } from '../../data/time';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { settings } from '../../i18n/settings';
import { Button, Card, Choice, Muted, Row, Sheet } from '../../ui';
import css from './settings.module.css';
import { Backup } from './Backup';
import { SignInSheet } from './SignInSheet';

// Each name stays in its own language, so it can be found from any other one.
const LANGUAGES: readonly { value: Lang; label: string }[] = [
  { value: 'vi', label: 'Tiếng Việt' },
  { value: 'en', label: 'English' },
  { value: 'de', label: 'Deutsch' },
];

export function SettingsSheet() {
  const shared = useMessages(common);
  const t = useMessages(settings);
  const [lang, setLang] = useLang();
  const [theme, setTheme] = useTheme();
  const sync = useSync();
  const [signingIn, setSigningIn] = useState(false);
  const navigate = useNavigate();
  const { key } = useLocation();

  // Going back leaves no extra history entry. The key is 'default' when the app
  // was opened at this address, so there is no earlier screen to go back to.
  const close = () => {
    if (key === 'default') navigate('/', { replace: true });
    else navigate(-1);
  };

  if (signingIn) return <SignInSheet onClose={() => setSigningIn(false)} />;
  return (
    <Sheet title={shared.settings} onClose={close}>
      <Choice label={t.language} options={LANGUAGES} value={lang} onChange={setLang} />
      <Choice
        label={t.colour}
        options={[{ value: 'day', label: t.day }, { value: 'night', label: t.night }]}
        value={theme}
        onChange={setTheme}
      />
      <Muted>{t.sync}</Muted>
      {sync.account === null ? (
        <>
          <div>{t.signedOut}</div>
          <Row><Button primary onClick={() => setSigningIn(true)}>{t.signIn}</Button></Row>
        </>
      ) : (
        <Card role="status" className={css.sync}>
          <div>{statusText(sync, t)}</div>
          <Muted>{sync.account}</Muted>
        </Card>
      )}
      <Backup />
      <Row><Button className={css.done} onClick={close}>{shared.done}</Button></Row>
    </Sheet>
  );
}

function statusText(sync: SyncStatus, t: Record<'syncing' | 'synced' | 'offline' | 'syncFailed', string>): string {
  if (sync.state === 'ok' && sync.syncedAt) return `${t.synced} ${timeOfDay(sync.syncedAt)}`;
  if (sync.state === 'offline') return t.offline;
  return sync.state === 'failed' ? t.syncFailed : t.syncing;
}
