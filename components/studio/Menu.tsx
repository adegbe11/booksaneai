'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export interface MenuItem { label: string; hint?: string; icon?: ReactNode; run: () => void }

/** A button that opens a short list. Arrow keys move, Escape closes, a click outside closes. */
export default function Menu({ label, trigger, items, className = '', disabled }: { label: string; trigger: ReactNode; items: MenuItem[]; className?: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<React.CSSProperties>({});
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
    const outside = (e: Event) => { if (!list.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) setOpen(false); };
    const shut = () => setOpen(false);
    document.addEventListener('pointerdown', outside); window.addEventListener('resize', shut);
    return () => { document.removeEventListener('pointerdown', outside); window.removeEventListener('resize', shut); };
  }, [open]);
  function toggle() {
    const r = button.current!.getBoundingClientRect();
    const width = Math.min(items.every(item=>!item.hint&&!item.icon)?220:300, innerWidth - 24), below = innerHeight - r.bottom - 16, up = below < 260 && r.top > below;
    setPlace({ width, left: Math.max(12, Math.min(r.left, innerWidth - width - 12)), maxHeight: Math.min(460, up ? r.top - 16 : below), ...(up ? { bottom: innerHeight - r.top + 6 } : { top: r.bottom + 6 }) });
    setOpen(!open);
  }
  function keys(e: React.KeyboardEvent) {
    const all = [...(list.current?.querySelectorAll('button') || [])], at = all.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); button.current?.focus(); }
    if (e.key === 'Tab') setOpen(false);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[(at + (e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length]?.focus(); }
  }
  return <><button ref={button} type="button" className={className} aria-label={label} title={label} aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined} disabled={disabled} onClick={toggle}>{trigger}</button>
    {open && <div ref={list} id={id} role="menu" aria-label={label} className="pop-menu" style={place} onKeyDown={keys}>
      {items.map(i => <button key={i.label} type="button" role="menuitem" aria-label={i.label} onClick={() => { setOpen(false); i.run(); }}>{i.icon}<span><strong>{i.label}</strong>{i.hint && <small>{i.hint}</small>}</span></button>)}
    </div>}</>;
}
