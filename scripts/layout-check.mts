// Lays out a long test novel in many designs and measures the pages the way a typesetter would.
// Run: node --import tsx scripts/layout-check.mts [part/of] [--full] [--pdf folder]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import puppeteer, { type Browser } from 'puppeteer';
import { newProject, newSection, type StudioProject } from '../lib/studio/model';
import { printHtml } from '../lib/studio/publication';
import { THEMES, TRIM_IDS, type TrimId } from '../lib/studio/themes';

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const SENTENCES = `The ferry left without her, and Clara watched it shrink into the grey.|Nobody on the landing spoke.|It was an extraordinarily quiet morning, even by the standards of the northern villages, where conversation was considered an extravagance.|She counted the coins again.|Her grandmother had kept a photograph of the lighthouse on the kitchen wall, slightly crooked, and nobody had ever been permitted to straighten it.|“You should have come yesterday,” said the harbourmaster.|“Yesterday I was somebody else,” she said.|He considered this for longer than it deserved.|The rope creaked, the water slapped at the stones, and somewhere behind the warehouses a dog announced its dissatisfaction with the weather.|Rain began.|By the time she reached the hotel her shoes were ruined, her letters of introduction were illegible, and her temper had settled into something cold and useful.|There were eleven rooms and one guest.|The incomprehensible instructions she had been given made a little more sense now that she could see the shape of the bay.|She slept badly and dreamed of stairs.|What the letter had not mentioned, and what she would later describe as a characteristically thoughtless omission, was that the lighthouse had been empty for thirty years.|He laughed.|A misunderstanding, perhaps, or a deliberate misrepresentation; with her uncle the distinction had never been worth much.|The key turned.`.split('|');
const text = (t: string, marks?: { type: string }[]) => ({ type: 'text', text: t, ...(marks ? { marks } : {}) });
const para = (t: string) => ({ type: 'paragraph', content: [text(t)] });
const prose = () => Array.from({ length: 1 + Math.floor(rnd() * 6) }, () => SENTENCES[Math.floor(rnd() * SENTENCES.length)]).join(' ');

/** A novel with parts, scene breaks, subheads, quotes, lists, italics and footnotes. */
export function testNovel(chapters = 12): StudioProject {
  seed = 7;
  const p = newProject();
  p.title = 'The Keeper of Small Hours'; p.author = 'Test Author';
  const section = (kind: 'chapter' | 'frontmatter' | 'backmatter' | 'part', title: string, content: object[]) => ({ ...newSection(kind, title), document: { type: 'doc', content } as never });
  p.sections = [section('frontmatter', 'Dedication', [para('For everyone who missed the boat.')]), section('frontmatter', 'Copyright', [para('Copyright © 2026 Test Author. All rights reserved.'), para('First edition.')]),
    section('frontmatter', 'Epigraph', [para('The sea is a slow reader.'), para('Old proverb')]), section('frontmatter', 'Preface', Array.from({ length: 14 }, () => para(prose()))), section('part', 'Arrivals', [{ type: 'paragraph' }])];
  for (let i = 0; i < chapters; i++) {
    if (i === Math.floor(chapters / 2)) p.sections.push(section('part', 'Departures', [{ type: 'paragraph' }]));
    const content: Record<string, unknown>[] = [];
    const n = 26 + Math.floor(rnd() * 26);
    for (let k = 0; k < n; k++) {
      if (k && k % 13 === 0) content.push({ type: 'horizontalRule' });
      if (i % 4 === 2 && k === 7) content.push({ type: 'heading', attrs: { level: 2 }, content: [text('The first letter')] });
      if (i % 4 === 2 && k === 9) content.push({ type: 'blockquote', content: [para('Come before the weather turns. Bring the key, and tell nobody whose it was.')] });
      if (i % 4 === 3 && k === 11) content.push({ type: 'bulletList', content: ['One lamp', 'Two blankets', 'The brass key'].map(t => ({ type: 'listItem', content: [para(t)] })) });
      const node = para(prose()) as { type: string; content: object[] };
      if (k % 9 === 4) node.content.push(text(' She did not '), text('entirely', [{ type: 'italic' }]), text(' believe it.'));
      if (i % 3 === 1 && (k === 2 || k === 15)) node.content.push({ type: 'footnote', attrs: { note: 'The lighthouse was decommissioned in 1961, after which the lamp was sold to a private collector.' } });
      content.push(node);
    }
    p.sections.push(section('chapter', ['The Landing', 'A Room Above the Water', 'Letters', 'The Harbourmaster’s Unreasonable Request', 'Low Tide', 'What the Keeper Knew'][i % 6], content));
  }
  p.sections.push(section('backmatter', 'About the Author', [para('Test Author lives by the sea.')]));
  return p;
}

export interface Report { pages: number; pairs: number; uneven: number; short: number[]; stranded: number[]; offPlan: string[]; flowed: number; ragged: number; ms: number }

export async function measure(browser: Browser, project: StudioProject, pdf?: string): Promise<Report> {
  const page = await browser.newPage();
  try {
    await page.setRequestInterception(true);
    const html = printHtml(project);
    page.on('request', req => {
      const url = new URL(req.url());
      if (url.protocol === 'data:' || url.protocol === 'about:') return void req.continue();
      if (url.host !== 'booksane.test') return void req.abort();
      if (url.pathname === '/') return void req.respond({ contentType: 'text/html; charset=utf-8', body: html });
      try { void req.respond({ body: readFileSync(path.join('public', url.pathname)) }); } catch { void req.respond({ status: 404 }); }
    });
    const start = Date.now();
    await page.goto('http://booksane.test/', { timeout: 60000 });
    await page.waitForFunction('window.booksaneReady === true || !!window.booksaneError', { timeout: 60000 });
    const error = await page.evaluate('window.booksaneError');
    if (error) throw new Error(String(error));
    const ms = Date.now() - start;
    const facts = await page.evaluate(`(() => {
      const pages = [...document.querySelectorAll('.pagedjs_page')];
      const layout = window.booksaneLayout;
      const info = pages.map((page, i) => {
        const box = page.querySelector('.pagedjs_page_content');
        const section = box.querySelector('.book-section');
        const kids = section ? [...section.children].filter(e => e.getBoundingClientRect().height) : [];
        const last = kids[kids.length - 1], first = kids[0];
        const plain = e => e && e.tagName === 'P' && !e.classList.contains('scene-break');
        const lh = plain(last) ? parseFloat(getComputedStyle(last).lineHeight) : 0;
        const lines = kids.reduce((n, e) => n + Math.round(e.getBoundingClientRect().height / (lh || 20)), 0);
        const notes = page.querySelector('.pagedjs_footnote_area')?.getBoundingClientRect().height || 0;
        const linesIn = e => Math.round(e.getBoundingClientRect().height / (parseFloat(getComputedStyle(e).lineHeight) || 1));
        return { id: section?.id || section?.dataset.id || '', kind: section?.className || '', bottom: last ? last.getBoundingClientRect().bottom - page.getBoundingClientRect().top : 0, foot: box.getBoundingClientRect().bottom - page.getBoundingClientRect().top - 0, lines, notes, lh,
          topStub: plain(first) && first.classList.contains('bk-cont') && linesIn(first) < 2, tailStub: plain(last) && last.classList.contains('bk-split') && !last.classList.contains('bk-cont') && linesIn(last) < 2, sceneEdge: !!(first?.classList.contains('scene-break') || last?.classList.contains('scene-break')), headEdge: !!last && /^H/.test(last.tagName) };
      });
      const out = { pages: pages.length, pairs: 0, uneven: 0, gaps: [], short: [], stranded: [], offPlan: [], why: [], adjusted: layout.adjusted, flowedIds: layout.flowed, flowed: layout.flowed.length, ragged: 0 };
      info.forEach((a, i) => {
        const b = info[i + 1], ends = !b || b.id !== a.id;
        if (!a.id || !/chapter|frontmatter|backmatter/.test(a.kind) || /display/.test(a.kind)) return;
        if (ends && i && info[i - 1].id === a.id && a.lines < 5) out.short.push(i + 1);
        if (a.topStub || a.tailStub || a.headEdge || 0) { out.stranded.push(i + 1); out.why.push((i + 1) + (a.topStub ? 'top-line' : a.tailStub ? 'last-line' : a.headEdge ? 'heading' : '')); }
        // Left page i+1 is even. Compare with the right page beside it when the chapter continues past both.
        if ((i + 1) % 2 === 0 && b && b.id === a.id && info[i + 2]?.id === a.id) { out.pairs++; const la = a.bottom + (a.notes ? 0 : 0); if (!a.notes && !b.notes && Math.abs(la - b.bottom) > 3) { out.uneven++; out.gaps.push([i + 1, Math.round(la - b.bottom)]); } }
      });
      for (const [id, n] of Object.entries(layout.planned)) { const real = info.filter(p => p.id === id).length; if (real !== n) out.offPlan.push(id + ': planned ' + n + ', got ' + real); }
      const ps = [...document.querySelectorAll('.chapter > p.bk-split')];
      out.scenes = info.filter(p => p.sceneEdge).length;
      out.ragged = ps.filter(p => getComputedStyle(p).textAlign !== 'justify').length;
      return out;
    })()`) as Report;
    if (pdf) writeFileSync(pdf, await page.pdf({ printBackground: true, preferCSSPageSize: true }));
    return { ...facts, ms };
  } finally { await page.close(); }
}

const arg = process.argv.slice(2);
if (process.argv[1]?.endsWith('layout-check.mts')) {
  const [part, of] = (arg.find(a => /^\d+\/\d+$/.test(a)) || '1/1').split('/').map(Number);
  const folder = arg.includes('--pdf') ? arg[arg.indexOf('--pdf') + 1] : '';
  const cases: [string, (p: StudioProject) => void][] = [
    ...THEMES.map(t => [`theme ${t.id}`, (p: StudioProject) => { p.design.theme = t.id; }] as [string, (p: StudioProject) => void]),
    ...(arg.includes('--full') ? TRIM_IDS : ['5x8', '5.5x8.5', 'a5', '8.5x11'] as TrimId[]).map(t => [`trim ${t}`, (p: StudioProject) => { p.design.trim = t; }] as [string, (p: StudioProject) => void]),
    ['chapters on any page', p => { p.design.recto = false; }], ['compact 10.5/1.3', p => { p.design.recto = false; p.design.fontSize = 10.5; p.design.lineHeight = 1.3; p.design.opening = 0.45; }],
    ['large print', p => { p.design.largePrint = true; }], ['three-line minimum', p => { p.design.minLines = 3; }],
  ];
  const browser = await puppeteer.launch({ headless: true });
  let bad = 0;
  if (folder) mkdirSync(folder, { recursive: true });
  for (const [i, [name, set]] of cases.entries()) {
    if (i % of !== part - 1) continue;
    const p = testNovel(8); set(p);
    const r = await measure(browser, p, folder ? path.join(folder, name.replace(/\W+/g, '-') + '.pdf') : undefined);
    const ok = !r.offPlan.length && !r.short.length && !r.flowed && !r.stranded.length && r.uneven <= r.pairs * 0.05;
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'LOOK'} ${name.padEnd(22)} ${String(r.pages).padStart(4)} pages  uneven ${r.uneven}/${r.pairs}  short ends ${r.short.length}  stranded ${r.stranded.length ? (r as unknown as { why: string[] }).why.join(',') : 0}  scene at edge ${(r as unknown as { scenes: number }).scenes}  flowed ${r.flowed}  fitted ${(r as unknown as { adjusted: number }).adjusted}  ${r.ms} ms ${r.offPlan.join('; ')} ${r.uneven ? JSON.stringify((r as unknown as { gaps: number[][] }).gaps.slice(0, 5)) : ''}`);
  }
  await browser.close();
  process.exitCode = bad ? 1 : 0;
}
