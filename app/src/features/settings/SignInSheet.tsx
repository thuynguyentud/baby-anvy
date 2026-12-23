import { type FormEvent, useRef, useState } from 'react';
import { signIn, type SignInError } from '../../data/sync';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { settings } from '../../i18n/settings';
import { Button, ErrorText, Field, Row, Sheet } from '../../ui';
import css from './settings.module.css';

/** Signs in to the shared account. Closes itself once that worked. */
export function SignInSheet({ onClose }: { onClose: () => void }) {
  const c = useMessages(common);
  const t = useMessages(settings);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<SignInError | 'needLogin' | null>(null);
  const [waiting, setWaiting] = useState(false);
  // A ref, because a second tap can arrive before the next render.
  const busy = useRef(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy.current) return;
    if (!email.trim() || !password) return setError('needLogin');
    busy.current = true;
    setWaiting(true);
    setError(null);
    const failure = await signIn(email.trim(), password).catch(() => 'loginFailed' as const);
    busy.current = false;
    setWaiting(false);
    if (failure) setError(failure);
    else onClose();
  };

  return (
    <Sheet title={t.signIn} onClose={onClose}>
      <form className={css.form} noValidate onSubmit={(event) => void submit(event)}>
        <Field
          label={t.email}
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => { setEmail(event.target.value); setError(null); }}
        />
        <Field
          label={t.password}
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => { setPassword(event.target.value); setError(null); }}
        />
        {error && <ErrorText>{t[error]}</ErrorText>}
        <Row>
          <Button onClick={onClose}>{c.cancel}</Button>
          <Button primary type="submit" aria-busy={waiting}>{t.signIn}</Button>
        </Row>
      </form>
    </Sheet>
  );
}
