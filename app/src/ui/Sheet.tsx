import { type ReactNode, useEffect, useRef } from 'react';
import css from './ui.module.css';

/** Panel that slides over the bottom of the screen. Render it only while it is open. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={css.sheet}
      aria-label={title}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget && isOutside(event)) onClose(); }}
    >
      <div className={css.sheetBody}>
        <h1>{title}</h1>
        {children}
      </div>
    </dialog>
  );
}

/** The dialog's own padding also reports the dialog as target, so compare positions. */
function isOutside(event: { clientX: number; clientY: number; currentTarget: Element }): boolean {
  const box = event.currentTarget.getBoundingClientRect();
  return event.clientY < box.top || event.clientX < box.left || event.clientX > box.right;
}
