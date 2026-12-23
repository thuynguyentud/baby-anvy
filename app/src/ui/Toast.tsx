import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { common } from '../i18n/common';
import { useMessages } from '../i18n';
import css from './ui.module.css';

interface Toast {
  message: string;
  undo?: () => Promise<void>;
}
interface ToastApi {
  toast: Toast | null;
  show: (toast: Toast) => void;
  hide: () => void;
}

const VISIBLE_MS = 5000;
const Context = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const hide = useCallback(() => setToast(null), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hide, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast, hide]);
  const api = useMemo(() => ({ toast, show: setToast, hide }), [toast, hide]);
  return <Context value={api}>{children}</Context>;
}

/** `show({ message, undo })` after a change is saved. Replaces the previous toast. */
export function useToast(): ToastApi {
  const api = useContext(Context);
  if (!api) throw new Error('useToast needs ToastProvider');
  return api;
}

/** Placed by Screen. */
export function ToastSlot({ bottom }: { bottom: number }) {
  const { toast, hide } = useToast();
  const t = useMessages(common);
  return (
    <div role="status">
      {toast && (
        <div className={css.toast} style={{ bottom }}>
          <span>{toast.message}</span>
          {toast.undo && (
            <button type="button" onClick={() => { hide(); void toast.undo?.(); }}>{t.undo}</button>
          )}
        </div>
      )}
    </div>
  );
}
