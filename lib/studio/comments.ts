/** Notes between an author and an editor. They travel with the project and shared rooms, and never print. */
export interface BookComment { id: string; sectionId: string; author: string; text: string; quote?: string; at: number; done?: boolean }

export function validComments(value: unknown): value is BookComment[] {
  const str = (v: unknown, max: number) => typeof v === 'string' && v.length <= max;
  if (!Array.isArray(value) || value.length > 2000) return false;
  const ids = new Set<string>();
  return value.every(c => {
    if (!c || !str(c.id, 80) || ids.has(c.id) || !str(c.sectionId, 200) || !str(c.author, 120) || !str(c.text, 4000) || !c.text.trim() || !Number.isFinite(c.at)) return false;
    ids.add(c.id);
    return (c.quote === undefined || str(c.quote, 400)) && (c.done === undefined || typeof c.done === 'boolean');
  });
}

/** Joins two people's comments. A comment one person deleted stays deleted; one they changed wins over the untouched copy. */
export function mergeComments(base: BookComment[] = [], mine: BookComment[] = [], theirs: BookComment[] = []): BookComment[] {
  const by = (list: BookComment[]) => new Map(list.map(c => [c.id, c]));
  const b = by(base), m = by(mine), t = by(theirs);
  const out: BookComment[] = [];
  for (const id of new Set([...t.keys(), ...m.keys()])) {
    const was = b.get(id), a = m.get(id), c = t.get(id);
    if (was && (!a || !c)) continue;
    out.push(a && c ? (JSON.stringify(a) === JSON.stringify(was) ? c : a) : (a || c)!);
  }
  return out.sort((x, y) => x.at - y.at);
}