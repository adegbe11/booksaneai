import {useSyncExternalStore} from 'react';

/** The title a visitor types on a home page book. It stays in this browser tab until a manuscript takes it. */
export const TYPED_TITLE = 'booksane-typed-title';
let live: string | null = null; // exactly what is in the field, spaces included
const listeners = new Set<() => void>();
const tell = () => listeners.forEach(f => f());
const stored = () => { try { return sessionStorage.getItem(TYPED_TITLE)?.slice(0, 250) || ''; } catch { return ''; } };
const current = () => live ?? (live = stored());

export function typedTitle(): string { return current().trim(); }
export function forgetTypedTitle() { live = ''; try { sessionStorage.removeItem(TYPED_TITLE); } catch {} tell(); }
export function writeTypedTitle(value: string) {
  live = value;
  try { if (value.trim()) sessionStorage.setItem(TYPED_TITLE, value.trim()); else sessionStorage.removeItem(TYPED_TITLE); } catch {}
  tell();
}
/** Every book and page on the home page shares one title, so typing on one changes them all. */
export function useTypedTitle(): string {
  return useSyncExternalStore(f => { listeners.add(f); return () => { listeners.delete(f); }; }, current, () => '');
}
