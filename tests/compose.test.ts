import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import composer from '../public/layout/compose.js';
import { newProject, newSection, pageRole, readProject, textDocument } from '../lib/studio/model';
import { printHtml, studioEpub } from '../lib/studio/publication';
import { proofCheck } from '../lib/studio/proof';

type Row = { h: number; tail: number; note: number; cost: number };
const { planPages, hyphenPoints } = composer as unknown as { planPages: (rows: Row[], o: object) => number[]; hyphenPoints: (word: string) => number[] };
const split = (word: string) => { let out = '', at = 0; for (const p of hyphenPoints(word)) { out += word.slice(at, p) + '-'; at = p; } return out + word.slice(at); };
/** Rows for paragraphs of the given line counts, with the same penalties the page composer uses. */
const rows = (...paragraphs: number[]): Row[] => paragraphs.flatMap(n => Array.from({ length: n }, (_, l) => ({ h: 1, tail: 0, note: 0, cost: l === 0 ? 0 : (l < 2 ? 3200 : 0) + (n - l < 2 ? 3000 : 0) })));
const options = { capacity: 10, unit: 20, unitsPerLine: 1, noteGap: 20, startsRight: false };

test('page planner never strands a single line when it can avoid it', () => {
  for (const book of [[9, 3, 8, 4, 12, 5], [11, 11, 11], [3, 3, 3, 2, 7, 6, 4, 9]]) {
    const r = rows(...book), breaks = planPages(r, options);
    assert.ok(breaks.every(b => r[b].cost < 1000), `${book}: ${breaks}`);
    const edges = [0, ...breaks, r.length];
    assert.ok(edges.slice(1).every((end, i) => end - edges[i] <= 10), 'no page is overfull');
  }
});

test('page planner keeps facing pages level', () => {
  const r = rows(4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4), breaks = planPages(r, options);
  const edges = [0, ...breaks, r.length];
  const sizes = edges.slice(1).map((end, i) => end - edges[i]);
  for (let i = 0; i + 2 < sizes.length; i += 2) assert.equal(sizes[i], sizes[i + 1], sizes.join());
});

test('page planner leaves room for footnotes', () => {
  const r = rows(6, 6, 6); r[3].note = 50;
  const [first] = planPages(r, options);
  assert.ok(first * 20 + 50 + 20 <= 200, String(first));
});

test('long words divide only in safe places', () => {
  for (const word of ['through', 'strength', 'Clara', 'it', 'https://example.com/pages', 'straight']) assert.equal(split(word), word);
  for (const word of ['extraordinary', 'misunderstanding', 'conversation', 'characteristically']) {
    assert.match(split(word), /-/, word);
    assert.ok(split(word).split('-').every(p => p.length >= 2), split(word));
  }
  assert.doesNotMatch(split('largely'), /lar-gely/);
  assert.equal(split('misunderstanding'), 'mis-under-standing');
  assert.equal(split('standalone'), 'stand-alone');
  assert.equal(split('readjust'), 'readjust');
});

test('front pages print in publishing order and stay out of the contents', () => {
  const p = newProject(true);
  p.sections = [{ ...newSection('frontmatter', 'Dedication'), document: textDocument('For you.') }, { ...newSection('frontmatter', 'Preface'), document: textDocument('Hello.') }, { ...newSection('frontmatter', 'Copyright'), document: textDocument('© Someone.') }, ...p.sections.filter(s => s.kind === 'chapter')];
  const html = printHtml(p, false);
  const at = (s: string) => html.indexOf(s);
  assert.ok(at('id="section-2"') < at('id="section-0"') && at('id="section-0"') < at('<section class="contents">') && at('<section class="contents">') < at('id="section-1"'));
  assert.doesNotMatch(html, /href="#section-[02]"/);
  assert.match(html, /href="#section-1"/);
  assert.equal(html.match(/data-opens-body=""/g)?.length, 1);
  assert.equal(pageRole({ kind: 'chapter', title: 'Copyright' }), 'text');
});

test('text is justified by default, left alone for verse, and always follows the author', () => {
  const p = newProject(true);
  assert.match(printHtml(p, false), / p\{text-align:justify\}/);
  assert.match(printHtml(p, false), />p:not\(\.scene-break\)/, 'scene breaks stay centred');
  p.design.theme = 'poetry';
  assert.doesNotMatch(printHtml(p, false), / p\{text-align:justify\}/);
  p.design.justify = true;
  assert.match(printHtml(readProject(p), false), / p\{text-align:justify\}/);
  assert.throws(() => readProject({ ...p, design: { ...p.design, justify: 'yes' as never } }));
});

test('ebooks keep one identity, nest chapters in parts and describe their accessibility', async () => {
  const p = newProject(true);
  p.sections.splice(1, 0, newSection('part', 'Beginnings'));
  const open = async () => JSZip.loadAsync(await (await studioEpub(p)).arrayBuffer());
  const [one, two] = [await open(), await open()];
  const opf = await one.file('EPUB/package.opf')!.async('string');
  const uid = (s: string) => s.match(/id="uid">([^<]+)/)![1];
  assert.equal(uid(opf), uid(await two.file('EPUB/package.opf')!.async('string')));
  assert.match(opf, /schema:accessibilityFeature">structuralNavigation/);
  const nav = await one.file('EPUB/nav.xhtml')!.async('string');
  assert.match(nav, /Beginnings<\/a><ol><li><a[^>]*>A quieter kind of discovery/);
  assert.match(nav, /epub:type="landmarks"/);
  assert.equal(nav.match(/<ol>/g)!.length, nav.match(/<\/ol>/g)!.length);
  assert.doesNotMatch(nav, /Dedication/);
});

test('print check reports what it measured', () => {
  const p = newProject(true); p.design.outside = 0.3;
  const base = { pages: 120, blank: [120], overflow: [], images: [] };
  const titles = (facts: object, mode: 'upload' | 'design' = 'design') => proofCheck(p, { ...base, ...facts }, 'ingram', { mode }).map(i => i.title);
  assert.ok(titles({}).includes('Outside margins are tight'));
  assert.ok(titles({ missingFonts: ['lora'] }).includes('A font did not load'));
  assert.ok(titles({ uneven: [8], loneLines: [] }).includes('Some facing pages end at different heights'));
  assert.ok(!titles({}, 'upload').includes('Text stays inside the safe area'));
});
