import { useLocation, useNavigate } from 'react-router';
import { type Lang, useLang, useTheme } from '../../data/device';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { settings } from '../../i18n/settings';
import { Button, Choice, Row, Sheet } from '../../ui';
import css from './settings.module.css';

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
  const navigate = useNavigate();
  const { key } = useLocation();

  // Going back leaves no extra history entry. The key is 'default' when the app
  // was opened at this address, so there is no earlier screen to go back to.
  const close = () => {
    if (key === 'default') navigate('/', { replace: true });
    else navigate(-1);
  };

  return (
    <Sheet title={shared.settings} onClose={close}>
      <Choice label={t.language} options={LANGUAGES} value={lang} onChange={setLang} />
      <Choice
        label={t.colour}
        options={[{ value: 'day', label: t.day }, { value: 'night', label: t.night }]}
        value={theme}
        onChange={setTheme}
      />
      <Row><Button className={css.done} onClick={close}>{shared.done}</Button></Row>
    </Sheet>
  );
}
