import { type ChangeEvent, useRef, useState } from 'react';
import { BadBackup, exportBackup, importBackup } from '../../data/backup';
import { db } from '../../data/db';
import { dayKey } from '../../data/time';
import { useMessages } from '../../i18n';
import { settings } from '../../i18n/settings';
import { Button, Muted, Row } from '../../ui';

/** Saves everything to a file and reads such a file back. */
export function Backup() {
  const t = useMessages(settings);
  const [result, setResult] = useState<string | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  // A ref, because a second tap can arrive before the next render.
  const busy = useRef(false);

  const run = async (action: () => Promise<string>) => {
    if (busy.current) return;
    busy.current = true;
    setResult(null);
    try {
      setResult(await action());
    } catch (error) {
      setResult(error instanceof BadBackup ? t.badFile : t.backupFailed);
    }
    busy.current = false;
  };

  const save = () => run(async () => {
    const now = new Date();
    download(await exportBackup(db, now), `baby-anvy-${dayKey(now)}.json`);
    return t.exported;
  });

  const load = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    void run(async () => `${t.imported} ${await importBackup(db, await file.text())}`)
      // Otherwise choosing the same file again does nothing.
      .finally(() => { input.value = ''; });
  };

  return (
    <>
      <Muted>{t.backup}</Muted>
      <Row>
        <Button onClick={() => void save()}>{t.exportFile}</Button>
        <Button onClick={() => picker.current?.click()}>{t.importFile}</Button>
      </Row>
      <input ref={picker} type="file" accept=".json,application/json" hidden onChange={load} />
      <div role="status">{result}</div>
    </>
  );
}

function download(text: string, name: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // The phone may still be reading it right after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
