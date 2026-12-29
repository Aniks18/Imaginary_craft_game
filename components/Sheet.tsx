'use client';

import { type ReactNode, useEffect, useRef } from 'react';

/** A window over the whole game: pause, looking for a match, and what went wrong. Keyboard focus stays inside. */
export default function Sheet({ title, text, code, busy, children }: { title: string; text?: string; code?: string; busy?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const box = ref.current!;
    if (!box.open) box.showModal();
    return () => box.close();
  }, []);
  return (
    <dialog className="sheet" ref={ref} aria-label={title} onCancel={(e) => e.preventDefault()} onClose={() => { if (ref.current && !ref.current.open) ref.current.showModal(); }}>
      <h2>{title}</h2>
      {code && <p className="code" aria-label={code.split('').join(' ')}>{code}</p>}
      {busy && <span className="dots" aria-hidden="true"><i /><i /><i /></span>}
      {text && <p role="status">{text}</p>}
      <div className="choices">{children}</div>
    </dialog>
  );
}
