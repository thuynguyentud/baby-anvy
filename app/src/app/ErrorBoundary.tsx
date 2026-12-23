import { Component, type ReactNode } from 'react';
import { useMessages } from '../i18n';
import { common } from '../i18n/common';
import { Button, Row } from '../ui';
import css from './app.module.css';

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override render() {
    return this.state.failed ? <Crash /> : this.props.children;
  }
}

function Crash() {
  const t = useMessages(common);
  return (
    <div className={css.crash} role="alert">
      <h1>{t.errorTitle}</h1>
      <p>{t.errorBody}</p>
      <Row><Button primary onClick={() => location.reload()}>{t.reload}</Button></Row>
    </div>
  );
}
