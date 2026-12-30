import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { documentHtml, documentText, newProject, newSection, pageRole, readProject, studioChecks, textDocument, type DocumentNode } from '../lib/studio/model';
import { ebookHtml, printHtml, studioEpub } from '../lib/studio/publication';
import { PAGE_TYPES, pageOfType, placePage } from '../lib/studio/pagetypes';
import { mergeComments, validComments, type BookComment } from '../lib/studio/comments';
import { mergeSections } from '../lib/studio/room';
import { autofix, bookGenre } from '../lib/studio/autofix';
import { keywordIdeas } from '../lib/studio/listing';

const t = (text: string): DocumentNode => ({ type: 'text', text });
const p = (text: string): DocumentNode => ({ type: 'paragraph', content: [t(text)] });
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const blocks: DocumentNode = { type: 'doc', content: [
  p('Before.'),
  { type: 'verse', content: [{ type: 'paragraph', content: [t('Line one'), { type: 'hardBreak' }, t('Line two')] }, p('Second stanza')] },
  { type: 'letter', content: [p('Dear Mara,')] },
  { type: 'message', attrs: { from: 'them', name: 'Mara <3' }, content: [t('Where are you?')] },
  { type: 'message', attrs: { from: 'me', name: '' }, content: [t('Almost there.')] },
  { type: 'image', attrs: { src: PNG, alt: 'A map', caption: 'The island', layout: 'full' } },
  { type: 'image', attrs: { src: PNG, alt: 'A key' } },
] };

test('verse, letters, text messages and captions reach print and ebook', async () => {
  const html = documentHtml(blocks);
  assert.match(html, /<p class="verse first">Line one<br\/>Line two<\/p><p class="verse last">Second stanza<\/p>/);
  assert.match(html, /<p class="letter first last">Dear Mara,<\/p>/);
  assert.match(html, /<div class="msg msg-them"><p class="msg-name">Mara &lt;3<\/p><p>Where are you\?<\/p><\/div><div class="msg msg-me"><p>Almost there/);
  assert.match(html, /<figure class="picture plate"><img [^>]*alt="A map"\/><figcaption>The island<\/figcaption><\/figure><img /);
  assert.match(documentText(blocks), /Where are you\?\s+Almost there\./);
  const book = newProject(true);
  book.sections[1].document = blocks;
  readProject(JSON.parse(JSON.stringify(book)));
  assert.match(printHtml(book, false), /class="msg msg-me"/);
  const zip = await JSZip.loadAsync(await (await studioEpub(book)).arrayBuffer());
  const page = await zip.file('EPUB/section-1.xhtml')!.async('string');
  assert.match(page, /verse first/); assert.match(page, /images\/image-1\.png/);
});

test('damaged blocks are refused', () => {
  const bad = (node: DocumentNode) => { const b = newProject(true); b.sections[1].document = { type: 'doc', content: [node] }; return () => readProject(b); };
  assert.throws(bad({ type: 'message', attrs: { from: 'nobody' }, content: [] }));
  assert.throws(bad({ type: 'image', attrs: { src: PNG, layout: 'huge' } }));
  assert.throws(bad({ type: 'image', attrs: { src: PNG, caption: 'x'.repeat(501) } }));
});

test('a poem that opens a chapter gets no drop cap', () => {
  const book = newProject(true);
  book.design = { ...book.design, dropCap: 'plain' };
  book.sections[1].document = { type: 'doc', content: [blocks.content![1]] };
  assert.doesNotMatch(printHtml(book, false), /<span class="dropcap">L/);
});

test('page types land where a printer would put them', () => {
  let book = newProject(true);
  book.author = 'Ada Pen';
  const add = (title: string) => { const type = Object.values(PAGE_TYPES).flat().find(x => x.title === title)!; book = { ...book, sections: placePage(book.sections, pageOfType(type, book)) }; };
  ['Copyright', 'Epilogue', 'Prologue', 'Glossary', 'Half title'].forEach(add);
  assert.deepEqual(book.sections.map(s => s.title), ['Half title', 'Dedication', 'Copyright', 'Prologue', 'A quieter kind of discovery', 'The shape of an ordinary day', 'Epilogue', 'About the author', 'Glossary']);
  assert.match(documentText(book.sections[2].document), new RegExp(`© ${new Date().getFullYear()} Ada Pen`));
  const html = printHtml(readProject(book), false);
  assert.ok(html.indexOf('display halftitle') < html.indexOf('class="title-page"'));
  assert.match(html, /Chapter 1<\/div><h1>A quieter kind/);
  assert.doesNotMatch(html, /section-label">[^<]*<\/div><h1>(Prologue|Epilogue)/);
  assert.doesNotMatch(ebookHtml(book), /class="[^"]*halftitle/);
  assert.ok(!studioChecks(book).some(f => /Half title/.test(f.message)));
  assert.ok(autofix(book).project.sections.some(s => pageRole(s) === 'halftitle'));
});

const note = (id: string, text = id, at = 1): BookComment => ({ id, sectionId: 's', author: 'Ed', text, at });
test('comments from two people are joined, and deletions hold', () => {
  const base = [note('a'), note('b')];
  assert.deepEqual(mergeComments(base, [note('a'), note('b'), note('c', 'c', 2)], [note('a', 'changed')]).map(c => [c.id, c.text]), [['a', 'changed'], ['c', 'c']]);
  assert.equal(validComments([note('a'), note('a')]), false);
  assert.equal(validComments([{ ...note('a'), text: ' ' }]), false);
  const book = newProject(true);
  const merged = mergeSections(book, { ...book, comments: [note('m')] }, { ...book, comments: [note('t', 't', 3)] });
  assert.deepEqual(merged?.comments?.map(c => c.id), ['m', 't']);
});

test('comments never reach the published files', async () => {
  const book = { ...newProject(true), comments: [note('x', 'SECRET-NOTE')] };
  readProject(book);
  assert.doesNotMatch(printHtml(book, false) + ebookHtml(book), /SECRET-NOTE/);
  const zip = await JSZip.loadAsync(await (await studioEpub(book)).arrayBuffer());
  for (const f of Object.values(zip.files)) if (!f.dir) assert.doesNotMatch(await f.async('string'), /SECRET-NOTE/);
});

test('a novel told by "she" is not called a memoir, and dull phrases are not offered', () => {
  const book = newProject();
  const scene = 'My mother kept the lighthouse lamp, said Clara. Her grandmother had polished the lighthouse lamp too. The shoes were ruined and the house stood empty for thirty years.';
  book.sections = [1, 2, 3].map(n => ({ ...newSection('chapter', `Chapter ${n}`), document: textDocument(Array(4).fill(scene).join('\n\n')) }));
  assert.notEqual(bookGenre(book), 'memoir');
  const { phrases } = keywordIdeas(book);
  assert.ok(phrases.includes('lighthouse lamp'));
  assert.ok(!phrases.some(k => /shoes|ruined|empty|thirty/.test(k)), phrases.join());
  book.sections.forEach(s => { s.document = textDocument('I remember my mother. When I was small, my father sang to me and I listened. '.repeat(20)); });
  assert.equal(bookGenre(book), 'memoir');
});
