import {paperCss} from './paper';
import {formattedDocument} from './autoformat';
import {numberedHeading, unnumberedHeading} from './themes';
import { isbnDigits } from './cover';
import JSZip from 'jszip';
import { STORES, documentHtml, documentText, escape, pageRole, readProject, safeUrl, type Store, type StudioProject } from './model';
import { TRIMS, chapterLabel, chapterOpening, fontFaceCss, fontStack, numberWords, resolveDesign, themeCss, trimInches, type ResolvedDesign } from './themes';

export const STORE_NAMES: Record<Store, string> = { amazon: 'Amazon Kindle', apple: 'Apple Books', kobo: 'Kobo', google: 'Google Play Books', bn: 'Barnes & Noble' };
export type EpubTarget = 'universal' | Store;
/** Scripts that lay out print pages. The PDF service inlines these same files, so preview and PDF always match. */
export const LAYOUT_SCRIPTS = ['/layout/paged.polyfill.js', '/layout/compose.js'];

const SHARED_CSS = `.callout{margin:1.3em 0;padding:.85em 1.05em;border:.6pt solid currentColor;border-radius:4pt;break-inside:avoid}.callout p{text-indent:0}.callout p+p{margin-top:.5em}
  .callout-tip{border-left:3pt solid currentColor}.callout-warning{border:1pt solid currentColor;background:#f3f3f1}.callout-quote{border:0;border-left:2pt solid currentColor;border-radius:0;font-style:italic}
  .part-head{text-align:center}.part-head .section-label{margin-bottom:1em}
  .also-by{list-style:none;padding:0;margin:0;text-align:center}.also-by li{margin:.55em 0;font-style:italic}.auto p{text-indent:0;text-align:center}.auto .series{font-variant:small-caps;letter-spacing:.05em;margin-bottom:1.2em}
  .store-links{list-style:none;padding:0;text-align:center}.store-links li{margin:.5em 0}
  .picture{margin:1.4em 0;text-align:center;break-inside:avoid}.picture figcaption{font-size:.82em;line-height:1.35;font-style:italic;margin-top:.6em}
  .msg{width:fit-content;max-width:76%;margin:.55em 0;padding:.45em .85em;border:.6pt solid currentColor;border-radius:1em;border-bottom-left-radius:.2em;break-inside:avoid;line-height:1.35}.msg p{text-indent:0;margin:0;text-align:left}.msg-me{margin-left:auto;border-radius:1em;border-bottom-right-radius:.2em;background:#ededed}.msg .msg-name{font-size:.72em;font-weight:bold;letter-spacing:.03em}
  section>p.verse,section>p.letter{text-indent:0;text-align:left;margin:1em 1.6em}section>p.letter{font-style:italic;margin:.5em 2em}section>p.letter.first{margin-top:1.2em}section>p.letter.last{margin-bottom:1.2em}`;

interface BuiltSection { kind: string; title: string; body: string; notes: string[]; auto?: boolean }

/** Every section of the book in reading order, including the pages Booksane writes for you ("Also by", "Stay in touch"). */
function buildSections(project: StudioProject, d: ResolvedDesign, forEbook: boolean, target: EpubTarget = 'universal'): BuiltSection[] {
  let chapterNo = 0;
  let partNo = 0;
  const out: BuiltSection[] = project.sections.map(s => {
    const notes: string[] = [];
    const html = documentHtml(formattedDocument(s,project.design), forEbook ? notes : undefined);
    if (s.kind === 'part') {
      return { kind: 'part', title: s.title, notes, body: `<header class="section-head part-head"><div class="section-label">Part ${numberWords(++partNo)}</div><h1>${escape(s.title)}</h1></header>${html}` };
    }
    const numbered = s.kind === 'chapter' && !unnumberedHeading(s.title);
    if(numbered) chapterNo++;
    if (pageRole(s) === 'halftitle') return { kind: s.kind, title: s.title, notes, body: `<p>${escape(project.title)}</p>` };
    const label = numbered && !numberedHeading(s.title) ? chapterLabel(d.label, chapterNo) : '';
    return { kind: s.kind, title: s.title, notes, body: `<header class="section-head">${label ? `<div class="section-label">${label}</div>` : ''}<h1>${escape(s.title)}</h1></header>${s.kind === 'chapter' ? chapterOpening(html, d) : html}` };
  });
  const pub = project.publishing || {};
  const also = (pub.alsoBy || []).map(t => t.trim()).filter(Boolean);
  if (also.length) {
    out.push({ kind: 'backmatter', title: `Also by ${project.author || 'the author'}`, notes: [], auto: true,
      body: `<header class="section-head"><h1>Also by ${escape(project.author || 'the author')}</h1></header>${pub.series ? `<p class="series">The ${escape(pub.series)} series</p>` : ''}<ul class="also-by">${also.map(t => `<li>${escape(t)}</li>`).join('')}</ul>` });
  }
  const raw = pub.storeLinks || {};
  const links: Partial<Record<Store | 'website', string>> = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, safeUrl(v)]).filter(([, v]) => v));
  const newsletterUrl = safeUrl(pub.newsletterUrl);
  const review = forEbook ? (target === 'universal' ? STORES.filter(s => links[s]) : STORES.filter(s => s === target && links[s])) : [];
  const site = links.website;
  if (pub.newsletterText || newsletterUrl || review.length || site) {
    const link = (url: string, text: string) => forEbook ? `<a href="${escape(url)}">${escape(text)}</a>` : escape(url.replace(/^https?:\/\//, ''));
    out.push({ kind: 'backmatter', title: 'Stay in touch', notes: [], auto: true,
      body: `<header class="section-head"><h1>Stay in touch</h1></header>${pub.newsletterText ? `<p>${escape(pub.newsletterText)}</p>` : ''}${newsletterUrl ? `<p>${link(newsletterUrl, 'Join the newsletter')}</p>` : ''}${site ? `<p>${link(site, site.replace(/^https?:\/\//, ''))}</p>` : ''}${review.length ? `<p>If you enjoyed this book, a short review helps other readers find it.</p><ul class="store-links">${review.map(s => `<li><a href="${escape(links[s] || '')}">Review on ${STORE_NAMES[s]}</a></li>`).join('')}</ul>` : ''}` });
  }
  return out;
}

const noteList = (notes: string[]) => notes.length ? `<section class="footnotes" epub:type="footnotes" role="doc-endnotes">${notes.map((n, i) => `<aside id="fn-${i + 1}" epub:type="footnote" role="doc-footnote"><p><a href="#fnref-${i + 1}">${i + 1}</a>. ${n}</p></aside>`).join('')}</section>` : '';

export function publicationCss(project: StudioProject): string {
  const d = resolveDesign(project.design);
  return `${fontFaceCss([d.body, d.heading])}
  *{box-sizing:border-box}body{font-family:${fontStack(d.body)};font-size:${d.fontSize}pt;line-height:${d.lineHeight};color:#171717;margin:0}
  h1,h2,h3{line-height:1.2;font-weight:normal;break-after:avoid}h1{font-size:26pt}h2{font-size:17pt}h3{font-size:14pt}h2,h3{font-family:${fontStack(d.heading)}}
  p{margin:0;text-indent:1.2em;orphans:${project.design.minLines??2};widows:${project.design.minLines??2}}header+p,h2+p,h3+p,.scene-break+p{ text-indent:0 }
  ul,ol{padding-left:1.6em}li p,blockquote p{ text-indent:0 }blockquote{font-style:italic;margin:1.5em}
  .scene-break{text-align:center;text-indent:0;margin:1.5em 0;break-after:avoid}img{max-width:100%;height:auto;break-inside:avoid}
  table{width:100%;border-collapse:collapse;margin:1.5em 0;font-size:.9em}td,th{border:.5pt solid currentColor;padding:.5em;vertical-align:top}td p,th p{ text-indent:0 }tr{break-inside:avoid}a{color:inherit}
  .title-page{text-align:center;padding-top:1.8in}.title-page p{text-indent:0}.title-page h1{font-family:${fontStack(d.heading)};font-size:32pt;font-weight:400}.subtitle{margin:1em 0 3em}
  .section-head{padding-top:${project.design.opening??.8}in;margin-bottom:2em}.section-label{font-size:9pt;letter-spacing:.16em;text-transform:uppercase;margin-bottom:1.5em}
  .contents h1{font-family:${fontStack(d.heading)}}.contents a{text-decoration:none}.contents li{margin:.7em 0}.contents ol{list-style:none;padding:0}
  .footnote{float:footnote;font-size:${Math.max(7, d.fontSize * 0.78).toFixed(2)}pt;line-height:1.35;text-indent:0;text-align:left;font-style:normal}
  ::footnote-call{font-size:.62em;vertical-align:super;line-height:0}
  ${SHARED_CSS}
  ${themeCss(d)}`;
}

/** Settings the page composer (public/layout/compose.js) needs to plan pages. Lengths are CSS pixels. */
export function composerOptions(project: StudioProject) {
  const d = resolveDesign(project.design);
  const [w, h] = trimInches(project.design.trim);
  const px = (inches: number) => Math.round(inches * 96 * 1000) / 1000;
  const noteSize = Math.max(7, d.fontSize * 0.78) * 96 / 72;
  return {
    width: px(w - (project.design.outside ?? 0.65) - (project.design.gutter ?? 0.75)), height: px(h - 0.75 - 0.8),
    minLines: project.design.minLines ?? 2, half: d.paragraph === 'block', recto: project.design.recto,
    hyphenate: hyphenates(project), noteSize, noteCall: d.fontSize * 0.62 * 96 / 72, noteGap: 15.5 * 96 / 72 + 2,
  };
}
/** Division rules are English only, so other languages rely on the browser's own dictionary. */
export function hyphenates(project: StudioProject): boolean { return project.design.hyphenate !== false && justified(project) && /^en\b/i.test(project.language); }
/** Books are set justified unless the author, or a theme made for verse or young readers, says otherwise. */
export function justifiedDesign(design: StudioProject['design']): boolean { return design.justify ?? !['poetry','childrens','clear-view','wide-meadow','haiku','line-break','sonnet','elegy','cadence','white-space'].includes(design.theme); }
export function justified(project: StudioProject): boolean { return justifiedDesign(project.design); }

export function printHtml(project: StudioProject, paginate = true): string {
  readProject(project);
  const size = TRIMS[project.design.trim].size;
  const gutter = project.design.gutter ?? 0.75;
  const outside = project.design.outside ?? 0.65;
  const d = resolveDesign(project.design);
  const q = (v: string) => escape(v).replace(/'/g, "\\'");
  // Solid black throughout: grey text is printed as a pattern of dots and looks fuzzy on paper.
  // The tallest picture that still fits a page, in whole lines of text.
  const line = d.fontSize * d.lineHeight, plate = Math.floor((trimInches(project.design.trim)[1] - 0.75 - 0.8) * 72 / line) * line - 1;
  const small = `font:8pt ${fontStack(d.body)};color:#000`;
  const numStyle = `font:9pt ${fontStack(d.body)};color:#000`;
  const num = `content:counter(page);${numStyle}`;
  const frontNum = `content:counter(page,lower-roman);${numStyle}`;
  const heads = d.runningHead === 'none' ? ['', ''] : d.runningHead === 'title-chapter'
    ? [`content:'${q(project.title)}';${small}`, `content:string(chapter-title);${small}`]
    : [`content:'${q(project.author)}';${small}`, `content:string(book-title);${small}`];
  const footer=project.design.footerText?.trim().replace(/[\\\r\n]/g,' ');
  const caption=footer?"content:'"+q(footer)+"';"+small:'';
  const centre = d.pageNumber === 'center' ? `@bottom-center{${num}}` : '';
  const outer = d.pageNumber === 'outer';
  const none = '@top-left{content:none}@top-right{content:none}@bottom-center{content:none}@bottom-left{content:none}@bottom-right{content:none}';
  const noHead = '@top-left{content:none}@top-right{content:none}';
  const built = buildSections(project, d, false).map((s, index) => ({ ...s, index, role: s.auto ? 'text' as const : pageRole(s) }));
  const html = (s: typeof built[number], first = false) => {
    const display = s.role !== 'text';
    const body = display ? s.body.replace(/^<header class="section-head">.*?<\/header>/, '') : s.body;
    return `<section class="book-section ${s.kind}${s.auto ? ' auto' : ''}${display ? ` display ${s.role}` : ''}" id="section-${s.index}"${first ? ' data-opens-body=""' : ''}${display ? ` aria-label="${escape(s.title)}"` : ''}>${display ? `<div class="display-block">${body}</div>` : body}</section>`;
  };
  // Printer's order: title, copyright on its back, dedication, epigraph, contents, then the rest of the front matter.
  const front = built.filter(s => s.kind === 'frontmatter');
  const opening = (['copyright', 'dedication', 'epigraph'] as const).flatMap(role => front.filter(s => s.role === role));
  const half = front.filter(s => s.role === 'halftitle');
  const prelims = front.filter(s => s.role === 'text');
  const main = built.filter(s => s.kind !== 'frontmatter');
  const listed = [...prelims, ...main];
  const contents = listed.map(s => `<li class="${s.kind === 'part' ? 'part-entry' : s.kind === 'frontmatter' ? 'front-entry' : ''}"><a href="#section-${s.index}">${escape(s.title)}</a></li>`).join('');
  return `<!doctype html><html lang="${escape(project.language)}"><head><meta charset="utf-8"><title>${escape(project.title)}</title><style>${publicationCss(project)}
  body{color:#000}
  @page{size:${size};margin:.75in ${outside}in .8in ${gutter}in;${centre}@footnote{border-top:.5pt solid #000;padding-top:5pt;margin-top:10pt}}
  @page:left{margin-left:${outside}in;margin-right:${gutter}in;${heads[0] ? `@top-left{${heads[0]}}` : ''}${outer ? `@bottom-left{${num}}` : ''}}
  @page:right{${heads[1] ? `@top-right{${heads[1]}}` : ''}${outer ? `@bottom-right{${num}}` : ''}}
  .book-section>p{font-kerning:normal;font-variant-ligatures:common-ligatures;letter-spacing:${(project.design.tracking ?? 0) / 100}em;hyphens:${project.design.hyphenate !== false && justified(project) && !/^en\b/i.test(project.language) ? 'auto' : 'manual'}}
  ${justified(project) ? '.book-section:not(.auto):not(.display)>p:not(.scene-break),.book-section:not(.auto):not(.display)>blockquote p{text-align:justify}' : ''}
  ${project.design.indent === undefined ? '' : '.book-section>p+p{text-indent:' + project.design.indent + 'em}'}
  .book-section p :is(em,strong,u,s,code,a){line-height:0}
  .book-section>.scene-break{margin:${d.lineHeight}em 0;line-height:${d.lineHeight};text-align:center}
  .book-section>blockquote{margin:${d.lineHeight}em 1.5em}
  .book-section>h2,.book-section>h3{margin:${d.fontSize * d.lineHeight}pt 0 0;text-align:left}
  ${d.paragraph === 'block' ? `.book-section>p{margin:0 0 ${d.lineHeight / 2}em}` : ''}
  .book-section>p.verse{text-align:left!important;text-indent:0!important;margin:${d.lineHeight}em 1.8em}
  .book-section>p.letter{text-align:left!important;text-indent:0!important;margin:0 2em}.book-section>p.letter.first{margin-top:${d.lineHeight}em}.book-section>p.letter.last{margin-bottom:${d.lineHeight}em}
  .book-section>p.verse+p:not(.verse),.book-section>p.letter+p:not(.letter),.book-section>.msg+p,.book-section>.picture+p{text-indent:0}
  .book-section>.msg{margin-top:0;margin-bottom:3pt}
  .plate{height:${plate}pt;margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center}.plate img{flex:0 1 auto;min-height:0;max-width:100%;object-fit:contain}
  .halftitle{break-before:auto!important}.halftitle .display-block{padding-top:2.1in;text-align:center;font-size:1.4em}${half.length ? '.title-page{break-before:right}' : ''}
  .bk-page{break-before:page}.bk-split{text-align-last:justify}.book-section>p.bk-cont{text-indent:0!important}
  @page title{${none}}
  @page part{${none}}
  @page display{${none}}
  @page front{${d.pageNumber === 'center' ? `@bottom-center{${frontNum}}` : ''}}
  @page front:left{${outer ? `@bottom-left{${frontNum}}` : ''}}
  @page front:right{${outer ? `@bottom-right{${frontNum}}` : ''}}
  @page front:first{${noHead}}
  @page back:first{${noHead}}
  @page chapter{${caption&&'@bottom-'+(d.pageNumber==='center'?'left':'center')+'{'+caption+'}'}}
  @page chapter:first{${noHead}}
  @page:blank{${none}}
  @page end{${none}}
  .end-page{page:end;break-before:page;color:transparent}
  .title-page{page:title}.title-page h1{string-set:book-title content(text)}.chapter .section-head h1{string-set:chapter-title content(text)}.book-section,.contents{break-before:page}.chapter{page:chapter;break-before:${project.design.recto ? 'right' : 'page'}}
  .contents{page:front;break-before:right}.frontmatter{page:front}.frontmatter:not(.display){break-before:right}.backmatter{page:back}
  [data-opens-body]{break-before:right;counter-reset:page 1}
  .display{page:display}.display p{text-indent:0}.dedication,.epigraph{break-before:right}.copyright{break-before:page}
  .dedication .display-block{padding-top:2.1in;text-align:center;font-style:italic}
  .epigraph .display-block{padding:2.1in .5in 0;text-align:center;font-style:italic}.epigraph .display-block>p:last-child:not(:first-child){font-style:normal;margin-top:1em}
  .copyright .display-block{font-size:${Math.max(7.5, d.fontSize * 0.78).toFixed(2)}pt;line-height:1.45;padding-top:3.2in}.copyright .display-block>p+p{margin-top:.8em}
  .part{page:part;break-before:right;break-after:page}.part .part-head{padding-top:2.6in;margin:0}
  .title-page h1{line-height:1.13;letter-spacing:-.02em;text-wrap:balance;margin:0 auto .65em;overflow-wrap:anywhere}
  .title-page h1::after{content:"";display:block;width:34pt;border-bottom:.65pt solid;margin:24pt auto}
  .title-page .subtitle{font-style:italic;margin:0 auto 2em}
  .title-page p:last-child{font-size:10pt;letter-spacing:.13em;text-transform:uppercase}
  .contents h1{font-size:20pt;text-align:${d.align};margin:.7in 0 1.4em}
  .contents li{break-inside:avoid;margin:0;padding:.3em 0}
  .chapter .section-head{break-inside:avoid;break-after:avoid}
  .chapter .section-head h1{text-wrap:balance}
  .contents a{display:block}.contents a::after{float:right;content:target-counter(attr(href),page)}.contents .front-entry a::after{content:target-counter(attr(href),page,lower-roman)}.contents .part-entry{margin-top:1.1em;font-variant:small-caps;letter-spacing:.04em}
  </style><style data-pagedjs-ignore>${paperCss(project.design)}@media screen{body{background:#e8e8e5}.pagedjs_pages{display:flex;flex-direction:column;align-items:center;gap:24px;padding:30px 0}.pagedjs_page{background:white;box-shadow:0 3px 15px #0001}.pagedjs_page_content{overflow:hidden}}</style>${paginate ? `<script>window.PagedConfig={auto:false};window.booksaneReady=false;</script>${LAYOUT_SCRIPTS.map(src => `<script src="${src}"></script>`).join('')}` : ''}</head><body>
  ${half.slice(0, 1).map(s => html(s)).join('')}<section class="title-page"><h1>${escape(project.title)}</h1>${project.subtitle ? `<p class="subtitle">${escape(project.subtitle)}</p>` : ''}<p>${escape(project.author)}</p></section>
  ${opening.map(s => html(s)).join('')}<section class="contents"><h1>Contents</h1><ol>${contents}</ol></section>${prelims.map(s => html(s)).join('')}${main.map((s, i) => html(s, i === 0)).join('')}${project.design.endBlank ? '<section class="end-page" aria-hidden="true">&#160;</section>' : ''}
  ${paginate ? `<script>(async()=>{const sheet=document.querySelector('style');const css=sheet.textContent;window.booksaneLayout=await window.BooksaneCompose.compose(document,${JSON.stringify(composerOptions(project))});sheet.remove();const base=document.baseURI.startsWith('http')?document.baseURI:'https://booksane.invalid/';const flow=await window.PagedPolyfill.preview(undefined,[{[base]:css}]);window.BooksaneCompose.numberPages(document);window.booksaneReady=true;window.booksanePages=flow.total;parent.postMessage({type:'booksane-layout',pages:flow.total},'*')})().catch(error=>{window.booksaneError=String(error);parent.postMessage({type:'booksane-layout-error'},'*')});</script>` : ''}</body></html>`;
}
export const EPUB_BASE_CSS = 'body{font-family:serif;line-height:1.5}h1,h2,h3{line-height:1.2}p{text-indent:1.2em;margin:0}h1+p,h2+p,h3+p,header+p{ text-indent:0 }img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid;padding:.5em}td p,th p{ text-indent:0 }.scene-break{text-align:center;text-indent:0;margin:1.5em 0}blockquote{margin:1.5em}.section-head{margin:2em 0 1.5em}.section-label{text-indent:0;font-size:.8em;letter-spacing:.14em;text-transform:uppercase;margin-bottom:.8em}.part .part-head{margin-top:30%}.noteref{font-size:.7em;vertical-align:super;line-height:0;text-decoration:none}.footnotes{margin-top:2em;padding-top:.6em;border-top:1px solid #999;font-size:.85em}.footnotes p{text-indent:0}.titlepage{text-align:center;margin-top:20%}.titlepage p{text-indent:0}.titlepage .subtitle{font-style:italic;margin:.6em 0 2em}.display p{text-indent:0}.dedication,.epigraph{text-align:center;font-style:italic;margin-top:25%}.plate{page-break-before:always;page-break-after:always}.copyright{font-size:.85em}.copyright p{margin-bottom:.8em}' + SHARED_CSS.replace(/\s+/g, ' ');

/** What each ebook section is, in the words reading systems and screen readers understand. */
function sectionType(s: BuiltSection): string {
  if (s.kind === 'chapter') return ['prologue', 'epilogue', 'introduction', 'conclusion'].find(t => unnumberedHeading(s.title) && s.title.toLowerCase().startsWith(t)) || 'chapter';
  if (s.kind === 'part') return s.kind;
  const role = s.auto ? 'text' : pageRole(s);
  if (role !== 'text') return role === 'copyright' ? 'copyright-page' : role === 'halftitle' ? 'halftitlepage' : role;
  return ['foreword', 'preface', 'introduction', 'prologue', 'epilogue', 'afterword', 'acknowledgments', 'appendix', 'glossary', 'bibliography'].find(t => s.title.toLowerCase().replace('acknowledgements', 'acknowledgments').startsWith(t)) || '';
}
const ARIA_ROLES = ['part', 'chapter', 'dedication', 'epigraph', 'foreword', 'preface', 'introduction', 'prologue', 'epilogue', 'conclusion', 'afterword', 'acknowledgments', 'appendix', 'glossary', 'bibliography'];

function ebookSection(s: BuiltSection, images: (html: string) => string = h => h): string {
  const type = sectionType(s), role = s.auto ? 'text' : pageRole(s);
  const body = role === 'text' ? s.body : s.body.replace(/^<header class="section-head">.*?<\/header>/, '');
  return `<section class="${s.kind}${s.auto ? ' auto' : ''}${role === 'text' ? '' : ` display ${role}`}"${type ? ` epub:type="${type}"` : ''}${ARIA_ROLES.includes(type) ? ` role="doc-${type}"` : ''}${type ? ` aria-label="${escape(s.title)}"` : ''}>${images(body)}${noteList(s.notes)}</section>`;
}

/** Contents for reading apps: chapters sit inside their part. Dedication, copyright and epigraph pages are left out, as in print. */
function navList(built: BuiltSection[]): string {
  let out = '', open = false;
  const close = () => { if (open) out += '</ol></li>'; open = false; };
  built.forEach((s, i) => {
    if (!s.auto && pageRole(s) !== 'text') return;
    const link = `<a href="section-${i}.xhtml">${escape(s.title)}</a>`;
    if (s.kind === 'part') { close(); if (built[i + 1]?.kind === 'chapter') { out += `<li>${link}<ol>`; open = true; } else out += `<li>${link}</li>`; return; }
    if (s.kind !== 'chapter') close();
    out += `<li>${link}</li>`;
  });
  close();
  return out;
}

const headingRule = (d: ResolvedDesign) => `.section-head h1,.titlepage h1${d.label === 'number' || d.label === 'roman' ? ',.section-label' : ''}{font-family:${fontStack(d.heading)}}`;

/** The heading font travels inside the ebook. Body text stays in the reader's own choice of font, as stores ask. */
async function embedFonts(project: StudioProject, d: ResolvedDesign): Promise<{ css: string; files: { name: string; bytes: ArrayBuffer }[] }> {
  const none = { css: '', files: [] };
  if (typeof window === 'undefined') return none;
  const extended = /[\u0100-\u024f\u1e00-\u1eff]/.test(project.title + project.sections.map(s => s.title).join(''));
  const faces = (fontFaceCss([d.heading]).match(/@font-face\{[^}]*\}/g) || []).filter(f => (extended || !f.includes('latin-ext')) && (f.includes('italic') ? d.theme.headingStyle === 'italic' : !/font-weight:700/.test(f)));
  try {
    const files = await Promise.all(faces.map(async face => {
      const url = face.match(/url\('([^']+)'\)/)![1];
      const res = await fetch(url);
      if (!res.ok) throw new Error(url);
      return { url, name: url.split('/').pop()!, bytes: await res.arrayBuffer() };
    }));
    const css = files.reduce((text, f) => text.replace(f.url, `fonts/${f.name}`), faces.join(''));
    return { css: css + headingRule(d), files };
  } catch { return none; }
}

/** `coverJpeg` is the front cover as base64 JPEG; it becomes the store thumbnail and the first page. */
export async function studioEpub(project: StudioProject, target: EpubTarget = 'universal', coverJpeg?: string): Promise<Blob> {
  readProject(project);
  const d = resolveDesign(project.design);
  const zip = new JSZip();
  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  zip.file('META-INF/container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="EPUB/package.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
  const assets: string[] = [];
  const packageImages = (html: string) => html.replace(/src="data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)"/g, (_, mime: string, bytes: string) => {
    const filename = `images/image-${assets.length + 1}.${mime === 'jpeg' ? 'jpg' : 'png'}`;
    zip.file(`EPUB/${filename}`, bytes, { base64: true });
    assets.push(`<item id="image-${assets.length + 1}" href="${filename}" media-type="image/${mime}"/>`);
    return `src="${filename}"`;
  });
  const xhtml = (title: string, body: string) => `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="${escape(project.language)}" xml:lang="${escape(project.language)}"><head><title>${escape(title)}</title><link rel="stylesheet" href="book.css" type="text/css"/></head><body>${body}</body></html>`;
  if (coverJpeg) {
    zip.file('EPUB/images/cover.jpg', coverJpeg, { base64: true });
    zip.file('EPUB/cover.xhtml', xhtml('Cover', `<section epub:type="cover" class="cover-page"><img src="images/cover.jpg" alt="${escape(project.title)} cover"/></section>`));
  }
  zip.file('EPUB/title.xhtml', xhtml(project.title, `<section epub:type="titlepage" class="titlepage"><h1>${escape(project.title)}</h1>${project.subtitle ? `<p class="subtitle">${escape(project.subtitle)}</p>` : ''}<p>${escape(project.author)}</p></section>`));
  // Reading apps open on the cover and title page, so a half title would only repeat them.
  const built = buildSections(project, d, true, target).filter(s => pageRole(s) !== 'halftitle');
  built.forEach((s, i) => zip.file(`EPUB/section-${i}.xhtml`, xhtml(s.title, ebookSection(s, packageImages))));
  const fonts = await embedFonts(project, d);
  fonts.files.forEach(f => zip.file(`EPUB/fonts/${f.name}`, f.bytes));
  const start = built.findIndex(s => s.kind !== 'frontmatter');
  zip.file('EPUB/nav.xhtml', xhtml('Contents', `<nav epub:type="toc" role="doc-toc" id="toc"><h1>Contents</h1><ol><li><a href="title.xhtml">Title page</a></li>${navList(built)}</ol></nav><nav epub:type="landmarks" id="landmarks" hidden="hidden"><h2>Landmarks</h2><ol>${coverJpeg ? '<li><a epub:type="cover" href="cover.xhtml">Cover</a></li>' : ''}<li><a epub:type="toc" href="nav.xhtml#toc">Contents</a></li>${start >= 0 ? `<li><a epub:type="bodymatter" href="section-${start}.xhtml">Start of the book</a></li>` : ''}</ol></nav>`));
  const bookStyle=themeCss(d,true).replace(/url\("data:image\/svg\+xml,([^"]+)"\)/,(_,encoded)=>{
    zip.file('EPUB/ornament.svg',decodeURIComponent(encoded));
    assets.push('<item id="ornament" href="ornament.svg" media-type="image/svg+xml"/>');
    return 'url("ornament.svg")';
  });
  zip.file('EPUB/book.css', EPUB_BASE_CSS + '.cover-page{margin:0;padding:0;text-align:center;page-break-after:always}.cover-page img{max-width:100%;max-height:100vh;height:auto}' + bookStyle + fonts.css);
  // The same book keeps the same identifier, so stores and reading apps see a new export as an update.
  const isbn = isbnDigits(project.cover?.isbn);
  const uid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(project.id) ? `urn:uuid:${project.id.toLowerCase()}` : `urn:booksane:${encodeURIComponent(project.id)}`;
  const description = project.listing?.description ? documentText(project.listing.description).replace(/\s+/g, ' ').trim() : '';
  const pictures = built.flatMap(s => s.body.match(/<img [^>]*>/g) || []);
  const described = pictures.every(tag => !/alt=""/.test(tag));
  const a11y = `<meta property="schema:accessMode">textual</meta>${pictures.length || coverJpeg ? '<meta property="schema:accessMode">visual</meta>' : ''}${described ? '<meta property="schema:accessModeSufficient">textual</meta>' : ''}${['structuralNavigation', 'tableOfContents', 'readingOrder', 'displayTransformability', ...(pictures.length && described ? ['alternativeText'] : [])].map(f => `<meta property="schema:accessibilityFeature">${f}</meta>`).join('')}<meta property="schema:accessibilityHazard">none</meta><meta property="schema:accessibilitySummary">Text can be resized and restyled, and chapters are marked for navigation.${pictures.length ? described ? ' Images have written descriptions.' : ' Some images have no written description.' : ''}</meta>`;
  const series = project.publishing?.series ? `<meta property="belongs-to-collection" id="series">${escape(project.publishing.series)}</meta><meta refines="#series" property="collection-type">series</meta>${project.publishing.seriesNumber ? `<meta refines="#series" property="group-position">${project.publishing.seriesNumber}</meta>` : ''}` : '';
  zip.file('EPUB/package.opf', `<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" prefix="schema: http://schema.org/" xml:lang="${escape(project.language)}"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">${uid}</dc:identifier><dc:title>${escape(project.title)}</dc:title><dc:creator>${escape(project.author)}</dc:creator><dc:language>${escape(project.language)}</dc:language>${isbn ? `<dc:identifier id="isbn">urn:isbn:${isbn}</dc:identifier>` : ''}${description ? `<dc:description>${escape(description)}</dc:description>` : ''}${a11y}${series}${coverJpeg ? '<meta name="cover" content="cover-image"/>' : ''}<meta property="dcterms:modified">${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}</meta></metadata><manifest>${coverJpeg ? '<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/><item id="cover-image" href="images/cover.jpg" media-type="image/jpeg" properties="cover-image"/>' : ''}<item id="title" href="title.xhtml" media-type="application/xhtml+xml"/><item id="nav" href="nav.xhtml" properties="nav" media-type="application/xhtml+xml"/><item id="css" href="book.css" media-type="text/css"/>${built.map((_, i) => `<item id="s${i}" href="section-${i}.xhtml" media-type="application/xhtml+xml"/>`).join('')}${fonts.files.map((f, i) => `<item id="font-${i + 1}" href="fonts/${f.name}" media-type="font/woff2"/>`).join('')}${assets.join('')}</manifest><spine>${coverJpeg ? '<itemref idref="cover"/>' : ''}<itemref idref="title"/><itemref idref="nav"/>${built.map((_, i) => `<itemref idref="s${i}"/>`).join('')}</spine></package>`);
  return zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip', compression: 'DEFLATE' });
}

export type ReaderTheme = 'white' | 'sepia' | 'dark';
/** The reading edition exactly as the EPUB styles it, for the on-screen eBook preview. */
export function ebookHtml(project: StudioProject, reader: ReaderTheme = 'white', size = 17): string {
  const d = resolveDesign(project.design);
  const colours = { white: ['#fbfaf6', '#222'], sepia: ['#f4ecd8', '#3b2f1f'], dark: ['#121212', '#d9d6cf'] }[reader];
  const body = buildSections(project, d, true).map((s, i) => pageRole(s) === 'halftitle' ? '' : ebookSection(s).replace('<section ', `<section id="book-section-${i}" `)).join('');
  return `<!doctype html><html lang="${escape(project.language)}"><head><meta charset="utf-8"><style>${fontFaceCss([d.heading])}${EPUB_BASE_CSS}${themeCss(d, true)}${headingRule(d)}body{margin:0;padding:28px 24px 40px;font-family:Georgia,serif;font-size:${size}px;color:${colours[1]};background:${colours[0]}}a{color:inherit}.titlepage{text-align:center;margin:30px 0 40px}.titlepage h1{font-size:1.8em;font-weight:400}section{margin-bottom:2.5em}${reader === 'dark' ? '.chapter .section-head h1::after{filter:invert(1)}.callout,.footnotes{border-color:#555}.callout-warning,.msg-me{background:#2a2a2a}' : ''}.cover-shot{display:block;width:100%;max-width:420px;margin:0 auto 34px;box-shadow:0 6px 20px #0003}</style></head><body>${project.cover?.thumb ? `<img class="cover-shot" src="${project.cover.thumb}" alt="Cover"/>` : ''}<section class="titlepage"><h1>${escape(project.title)}</h1>${project.subtitle ? `<p class="subtitle">${escape(project.subtitle)}</p>` : ''}<p>${escape(project.author)}</p></section>${body}</body></html>`;
}
