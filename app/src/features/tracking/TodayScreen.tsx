import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { Muted, Screen } from '../../ui';

export function TodayScreen() {
  const t = useMessages(common);
  return (
    <Screen title={t.today}>
      <Muted>{t.comingSoon}</Muted>
    </Screen>
  );
}
