import { generateJSON } from '@tiptap/core';
import sanitizeHtml from 'sanitize-html';
import { studioExtensions } from './extensions';
import { newProject, newSection, readProject, textDocument, documentText, words, type StudioProject } from './model';
import type { RecentBook } from '@/types';

export function htmlDocument(html: string) {
  return generateJSON(sanitizeHtml(html, {
    allowedTags: ['p', 'h2', 'h3', 'strong', 'b', 'em', 'i', 'u', 's', 'a', 'blockquote', 'ul', 'ol', 'li', 'br', 'hr', 'table', 'tbody', 'thead', 'tr', 'td', 'th', 'img', 'sup'],
    allowedAttributes: { sup: ['data-footnote'], p: ['style'], a: ['href'], img: ['src', 'alt'], td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan'] },
    allowedStyles: { p: { 'text-align': [/^(center|right)$/] } },
    allowedSchemes: ['https', 'http', 'mailto'], allowedSchemesByTag: { img: ['data'] },
  }), studioExtensions());
}

export function importPlainText(text: string, filename: string): StudioProject {
  const project = newProject();
  project.title = filename.replace(/\.[^.]+$/, '');
  project.sections = [];
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  let title = 'Manuscript'; let body: string[] = [];
  const flush = () => { if (body.join('\n').trim() || title !== 'Manuscript') project.sections.push({ ...newSection('chapter', title), document: textDocument(body.join('\n')) }); body = []; };
  for (let i=0;i<lines.length;i++) {
    const line=lines[i];
    if (/^chapter\s+(?:\d+|[ivxlcdm]+)\.?$/i.test(line.trim()) && /^[A-Z][^.!?]{1,60}$/.test(lines[i+1]?.trim()||'') && !lines[i+2]?.trim()) {
      flush(); title=line.trim().replace(/\.$/,'')+': '+lines[++i].trim(); continue;
    }
    if (/^\s*(chapter\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)\b.*|prologue|epilogue)\s*$/i.test(line)) { flush(); title = line.trim(); }
    else body.push(line);
  }
  flush();
  if (!project.sections.length) project.sections.push(newSection());
  project.importReport = { filename, messages: [], sourceWords: words(text), importedWords: project.sections.reduce((sum, s) => sum + words(documentText(s.document)), 0) };
  return project;
}

interface WordNode { type?: string; children?: WordNode[]; alignment?: string; styleId?: string; styleName?: string; isSmallCaps?: boolean; verticalAlignment?: string }

/** Turns Word's numbered links and the list at the end into real footnotes that sit where they are cited. */
export function attachFootnotes(source: Document): number {
  let count = 0;
  const used = new Set<Element>();
  source.querySelectorAll('a[href^="#footnote-"], a[href^="#endnote-"]').forEach(link => {
    const id = link.getAttribute('href')!.slice(1);
    if (/-ref-/.test(id)) return;
    const item = source.getElementById(id);
    const text = item?.textContent?.replace(/\s*↑\s*$/, '').replace(/\s+/g, ' ').trim().slice(0, 4000);
    if (!item || !text) return;
    const mark = source.createElement('sup');
    mark.setAttribute('data-footnote', text);
    (link.closest('sup') || link).replaceWith(mark);
    used.add(item);
    count++;
  });
  used.forEach(item => { const list = item.parentElement; item.remove(); if (list && !list.children.length) list.remove(); });
  return count;
}

export async function importFile(file: File): Promise<StudioProject> {
  if (file.size > 20 * 1024 * 1024) throw new Error('Choose a file smaller than 20 MB.');
  if (file.name.endsWith('.booksane') || file.name.endsWith('.json')) {
    const p = readProject(JSON.parse(await file.text()));
    return { ...p, id: crypto.randomUUID(), revision: 0, updatedAt: Date.now() };
  }
  if (/\.xml$/i.test(file.name)) return (await import('./structured')).parseBook(await file.text());
  if (/\.txt$/i.test(file.name)) return importPlainText(await file.text(), file.name);
  if (!/\.docx$/i.test(file.name)) throw new Error('Choose a DOCX, TXT, or BookSane project file.');
  const mammoth = await import('mammoth');
  const arrayBuffer = await file.arrayBuffer();
  const lost = { caps: 0, small: 0 };
  // Mammoth drops centring and says nothing about small caps, so note both while it reads the file.
  const { transforms } = mammoth as unknown as { transforms: { paragraph: (fn: (p: WordNode) => WordNode) => unknown } };
  const inspect = (p: WordNode): WordNode => {
    const visit = (n: WordNode) => { if (n.type === 'run' && n.isSmallCaps) lost.caps++; if (n.type === 'run' && /^(sub|super)script$/.test(n.verticalAlignment || '') && !JSON.stringify(n).includes('noteReference')) lost.small++; (n.children || []).forEach(visit); };
    visit(p);
    return !p.styleId && (p.alignment === 'center' || p.alignment === 'right') ? { ...p, styleId: 'bk-' + p.alignment, styleName: 'bk-' + p.alignment } : p;
  };
  const [converted, raw] = await Promise.all([mammoth.convertToHtml({ arrayBuffer }, {
    styleMap: ["p[style-name='bk-center'] => p.bk-center:fresh", "p[style-name='bk-right'] => p.bk-right:fresh"],
    transformDocument: transforms.paragraph(inspect),
  } as Parameters<typeof mammoth.convertToHtml>[1]), mammoth.extractRawText({ arrayBuffer })]);
  const project = newProject();
  project.title = file.name.replace(/\.docx$/i, '');
  project.sections = [];
  const source = new DOMParser().parseFromString(converted.value, 'text/html');
  const notes = attachFootnotes(source);
  source.querySelectorAll('p.bk-center, p.bk-right').forEach(p => p.setAttribute('style', `text-align:${p.classList.contains('bk-center') ? 'center' : 'right'}`));
  let title = 'Manuscript'; let html = '';
  const flush = () => { if (html.trim()) project.sections.push({ ...newSection('chapter', title), document: htmlDocument(html) }); html = ''; };
  for (const node of Array.from(source.body.children)) {
    if (node.tagName === 'H1') { flush(); title = node.textContent?.trim() || 'Untitled chapter'; }
    else html += node.outerHTML;
  }
  flush();
  if (!project.sections.length) project.sections.push(newSection());
  const messages = converted.messages.map(m => m.message);
  const unsupportedImages = Array.from(source.querySelectorAll('img')).filter(img => !/^data:image\/(png|jpeg);base64,/.test(img.src));
  if (unsupportedImages.length) messages.push(`${unsupportedImages.length} images use an unsupported format. Convert them to PNG or JPEG before importing.`);
  if (!source.querySelector('h1')) messages.push('This file does not use Heading 1 for its chapters. Check that each chapter starts in the right place.');
  if (notes) messages.push(`${notes} ${notes === 1 ? 'footnote was' : 'footnotes were'} brought in.`);
  if (lost.caps) messages.push(`Small caps became ordinary letters in ${lost.caps} ${lost.caps === 1 ? 'place' : 'places'}.`);
  if (lost.small) messages.push(`Raised or lowered characters became ordinary ones in ${lost.small} ${lost.small === 1 ? 'place' : 'places'}.`);
  project.importReport = { filename: file.name, messages, sourceWords: words(raw.value), importedWords: project.sections.reduce((sum, s) => sum + words(documentText(s.document)), 0) };
  readProject(project);
  return project;
}

export function migrateRecent(book: RecentBook): StudioProject {
  const p = book.bookData;
  if (!p) return importPlainText(book.rawText, book.title);
  const project = newProject();
  project.id = `legacy-${book.id}`; project.title = p.title; project.author = p.author; project.subtitle = p.subtitle || '';
  project.sections = p.chapters.map(ch => ({ ...newSection('chapter', ch.title), document: htmlDocument(ch.content) }));
  if (p.dedication) project.sections.unshift({ ...newSection('frontmatter', 'Dedication'), document: textDocument(p.dedication) });
  if (p.epigraph) project.sections.unshift({ ...newSection('frontmatter', 'Epigraph'), document: textDocument(`${p.epigraph}\n\n${p.epigraphAttribution || ''}`) });
  if (p.acknowledgments) project.sections.push({ ...newSection('backmatter', 'Acknowledgments'), document: textDocument(p.acknowledgments) });
  if (p.aboutAuthor) project.sections.push({ ...newSection('backmatter', 'About the author'), document: textDocument(p.aboutAuthor) });
  project.importReport = { filename: 'Previous BookSane project', messages: ['Recovered from the previous editor. The original local save remains available.'], sourceWords: p.metadata.wordCount, importedWords: project.sections.reduce((sum, s) => sum + words(documentText(s.document)), 0) };
  return project;
}
