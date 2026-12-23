import { useNavigate } from 'react-router';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { Button, Muted, Row, Sheet } from '../../ui';

export function SettingsSheet() {
  const t = useMessages(common);
  const navigate = useNavigate();
  const close = () => navigate('/', { replace: true });
  return (
    <Sheet title={t.settings} onClose={close}>
      <Muted>{t.comingSoon}</Muted>
      <Row><Button onClick={close}>{t.done}</Button></Row>
    </Sheet>
  );
}
