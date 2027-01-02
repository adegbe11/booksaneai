'use client';

import {paperCss} from '@/lib/studio/paper';
import {formattedDocument} from '@/lib/studio/autoformat';
import {recall,remember} from '@/lib/studio/bookmark';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Columns2, Smartphone } from 'lucide-react';
import { documentHtml, escape, type StudioProject } from '@/lib/studio/model';
import { justified, publicationCss } from '@/lib/studio/publication';
import { TRIMS, numberedHeading, unnumberedHeading, chapterLabel, chapterOpening, coverSize, fontStack, resolveDesign } from '@/lib/studio/themes';
import { DesignControls, Group, ThemeGallery, TrimSelect } from './DesignControls';
import { DEVICES, EbookPreview, MeasuredPages, trimLabel, type Device } from './BookPreview';
import type { ReaderTheme } from '@/lib/studio/publication';

type View = 'spread' | 'pages' | 'ebook';

function inches(value: string): number { const n = parseFloat(value); return value.endsWith('mm') ? n / 25.4 : n; }

/** A quick sketch of a chapter opening with the book's real CSS, shown while the full pages are being set. */
export function spreadHtml(project: StudioProject, chapterId: string, single = false): string {
  const d = resolveDesign(project.design);
  const [w, h] = TRIMS[project.design.trim].size.split(' ').map(v => Math.round(inches(v) * 96));
  const index = Math.max(0, project.sections.findIndex(s => s.id === chapterId));
  const section = project.sections[index];
  const previous = index > 0 ? project.sections[index - 1] : null;
  const chapterNo = project.sections.slice(0, index + 1).filter(s => s.kind === 'chapter' && !unnumberedHeading(s.title)).length;
  const label = section?.kind === 'chapter' && !numberedHeading(section.title) && !unnumberedHeading(section.title) ? chapterLabel(d.label, chapterNo) : '';
  const right = section ? `<section class="book-section ${section.kind}"><header class="section-head">${label ? `<div class="section-label">${label}</div>` : ''}<h1>${escape(section.title)}</h1></header>${section.kind === 'chapter' ? chapterOpening(documentHtml(formattedDocument(section,project.design)), d) : documentHtml(formattedDocument(section,project.design))}</section>` : '';
  const opener = `<div class="opener"><b>${escape(project.title)}</b>${project.author ? `<span>${escape(project.author)}</span>` : ''}</div>`;
  // Facing a first chapter, show the title page rather than a lonely dedication.
  const left = previous?.kind === 'chapter' ? `<section class="book-section ${previous.kind} tail">${documentHtml(formattedDocument(previous,project.design))}</section>` : '';
  const head = d.runningHead === 'none' ? ['', ''] : d.runningHead === 'title-chapter' ? [project.title, section?.title || ''] : [project.author, project.title];
  return `<!doctype html><html lang="${escape(project.language)}"><head><meta charset="utf-8"><style>${publicationCss(project)}${paperCss(project.design,true)}
  ${justified(project) ? '.book-section>p:not(.scene-break){text-align:justify}' : ''}
  html,body{margin:0;height:100%;background:transparent;overflow:hidden}
  .stage{position:fixed;inset:0;overflow:hidden;container-type:size}
  .spread{display:flex;position:absolute;left:50%;top:50%;transform-origin:top left;transform:scale(min(tan(atan2(96cqw,${single?w:2*w}px)),tan(atan2(94cqh,${h}px)),1.6)) translate(-50%,-50%);filter:drop-shadow(0 18px 40px rgba(20,30,25,.22));transition:transform .25s}
  .page{box-sizing:border-box;flex:none;position:relative;width:${w}px;height:${h}px;background:#fff;overflow:hidden;padding:${0.75 * 96}px ${0.65 * 96}px ${0.8 * 96}px ${0.75 * 96}px}
  .page.l{padding-left:${0.65 * 96}px;padding-right:${0.75 * 96}px;border-radius:4px 0 0 4px;background:linear-gradient(90deg,#fff 88%,#f1f1ee)}
  .page.r{border-radius:0 4px 4px 0;background:linear-gradient(90deg,#ecece8,#fff 9%)}
  .flow{height:100%;overflow:hidden;display:flex;flex-direction:column;-webkit-mask:linear-gradient(#000 86%,transparent);mask:linear-gradient(#000 86%,transparent)}.page.l .flow{justify-content:flex-end}
  .rh{position:absolute;top:${0.38 * 96}px;font:8pt ${fontStack(d.body)};color:#000}.page.l .rh{left:${0.65 * 96}px}.page.r .rh{right:${0.65 * 96}px}
  .pn{position:absolute;bottom:${0.4 * 96}px;left:0;right:0;text-align:center;font:9pt ${fontStack(d.body)};color:#000}.pn.l{text-align:left;left:${0.65 * 96}px}.pn.r{text-align:right;right:${0.65 * 96}px}
  .opener{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:1.5in 0 .6in;text-align:center;color:#111;font:13pt ${fontStack(d.body)}}.opener b{font:400 32pt/1.15 ${fontStack(d.heading)};overflow-wrap:anywhere;text-wrap:balance}
  ${single ? '.page.l{display:none}.spread{filter:none;transition:none}' : ''}</style></head><body><div class="stage"><div class="spread" id="spread">
  <div class="page l">${left && head[0] ? `<div class="rh">${escape(head[0])}</div>` : ''}<div class="flow">${left || opener}</div></div>
  <div class="page r"><div class="flow">${right}</div></div>
  </div></div><script>
  addEventListener('message',e=>{
    if(e.source!==parent||e.data?.type!=='book-preview-size')return;
    const stage=document.querySelector('.stage');
    stage.style.width='min(100vw,'+Number(e.data.width)+'px)';
    stage.style.height='min(100vh,'+Number(e.data.height)+'px)';
  });
  </script></body></html>`;
}

interface Laid { doc: Document; pages: HTMLElement[]; starts: Map<number, number>; project: StudioProject }
const SPREAD_CSS = 'html,body{overflow:hidden!important;background:transparent!important;margin:0!important}.pagedjs_pages{display:block!important;padding:0!important}.pagedjs_page{position:absolute!important;top:0;left:0;margin:0!important;transform-origin:top left;visibility:hidden;box-shadow:none!important}.pagedjs_page.bk-l{visibility:visible;background:linear-gradient(90deg,#fff 90%,#efefec)!important}.pagedjs_page.bk-r{visibility:visible;background:linear-gradient(90deg,#eaeae6,#fff 8%)!important}';

export default function DesignStudio({ project, change, selectedId, select }: { project: StudioProject; change: (fn: (p: StudioProject) => StudioProject) => void; selectedId: string; select: (id: string) => void }) {
  const [view, setView] = useState<View>(()=>recall(project.id).view||'spread');
  const [pages, setPages] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [device, setDevice] = useState<Device>('iphone');
  const [reader, setReader] = useState<ReaderTheme>('white');
  const [textSize, setTextSize] = useState(17);
  const chapters = project.sections.filter(s => s.kind === 'chapter');
  const current = project.sections.find(s => s.id === selectedId)?.kind === 'chapter' ? selectedId : chapters[0]?.id || project.sections[0]?.id || '';
  const sketch = useMemo(() => spreadHtml(project, current, true), [project, current]);
  const canvas = useRef<HTMLDivElement>(null);
  const [laid, setLaid] = useState<Laid | null>(null);
  const [turned, setTurned] = useState(0);
  const ready = laid?.project === project;
  const count = laid?.pages.length || 0;
  // Page 1 stands alone on the right. After it, spread n holds pages 2n and 2n + 1.
  const opening = Math.floor(((laid?.starts.get(project.sections.findIndex(s => s.id === current)) ?? 0) + 1) / 2);
  const last = Math.floor(count / 2);
  const spread = Math.max(0, Math.min(last, opening + turned));
  const shown = [spread * 2 - 1, spread * 2].filter(i => i >= 0 && i < count);
  useEffect(()=>setTurned(recall(project.id+':spread:'+current).turned||0),[project.id,current]);
  useEffect(()=>remember(project.id,{view}),[project.id,view]);
  const turnTo=(n:number)=>{remember(project.id+':spread:'+current,{turned:n});setTurned(n)};
  function onLayout(doc: Document) {
    const pages = [...doc.querySelectorAll<HTMLElement>('.pagedjs_page')];
    const starts = new Map<number, number>();
    pages.forEach((p, i) => { const n = p.querySelector('.pagedjs_page_content .book-section')?.id.match(/^section-(\d+)$/); if (n && !starts.has(Number(n[1]))) starts.set(Number(n[1]), i); });
    setLaid({ doc, pages, starts, project });
  }
  useEffect(() => {
    const box = canvas.current;
    if (!laid || !box || view !== 'spread') return;
    const { doc, pages } = laid;
    const css = doc.createElement('style');
    css.textContent = SPREAD_CSS;
    doc.head.append(css);
    const left = pages[spread * 2 - 1], right = pages[spread * 2];
    left?.classList.add('bk-l'); right?.classList.add('bk-r');
    const fit = () => {
      const page = right || left;
      if (!page?.offsetWidth) return;
      const w = page.offsetWidth, h = page.offsetHeight;
      const scale = Math.min((box.clientWidth - 40) / (w * 2), (box.clientHeight - 40) / h, 1.6);
      const x = (box.clientWidth - w * 2 * scale) / 2, y = (box.clientHeight - h * scale) / 2;
      if (left) left.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
      if (right) right.style.transform = `translate(${x + w * scale}px,${y}px) scale(${scale})`;
      doc.defaultView?.scrollTo(0, 0);
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box); fit();
    return () => { observer.disconnect(); css.remove(); [left, right].forEach(p => { p?.classList.remove('bk-l', 'bk-r'); if (p) p.style.transform = ''; }); };
  }, [laid, spread, view]);
  const setDesign = (design: StudioProject['design']) => change(p => ({ ...p, design }));
  const status = failed ? 'Layout failed. Try a simpler manuscript.' : pages ? `${pages} measured pages · ${trimLabel(project).replace('A5 · ', 'A5 · ')}` : 'Measuring pages…';
  return <div className="design-studio">
    <aside className="ds-themes" aria-label="Themes">
      <div className="ds-head"><h2>Choose a style</h2></div>
      <ThemeGallery design={project.design} change={setDesign}/>
    </aside>
    <main className="ds-stage">
      <div className="ds-toolbar">
        <div className="ds-seg" role="tablist" aria-label="Preview">
          <button role="tab" aria-selected={view === 'spread'} className={view === 'spread' ? 'on' : ''} onClick={() => setView('spread')}><Columns2 size={14}/>Spread</button>
          <button role="tab" aria-selected={view === 'pages'} className={view === 'pages' ? 'on' : ''} onClick={() => setView('pages')}><BookOpen size={14}/>Print</button>
          <button role="tab" aria-selected={view === 'ebook'} className={view === 'ebook' ? 'on' : ''} onClick={() => setView('ebook')}><Smartphone size={14}/>eBook</button>
        </div>
        <span className="ds-status" role="status">{status}</span>
      </div>
      {view === 'ebook' && <div className="ds-subbar">
        <div className="ds-seg small" role="group" aria-label="Device">{(Object.keys(DEVICES) as Device[]).map(k => <button key={k} aria-pressed={device === k} className={device === k ? 'on' : ''} onClick={() => setDevice(k)}>{DEVICES[k].label}</button>)}</div>
        <div className="ds-seg small" role="group" aria-label="Reading colours">{(['white', 'sepia', 'dark'] as ReaderTheme[]).map(k => <button key={k} aria-pressed={reader === k} className={reader === k ? 'on' : ''} onClick={() => setReader(k)}>{k[0].toUpperCase() + k.slice(1)}</button>)}</div>
        <div className="ds-seg small" role="group" aria-label="Text size"><button aria-label="Smaller text" onClick={() => setTextSize(n => Math.max(13, n - 2))}>A−</button><button aria-label="Larger text" onClick={() => setTextSize(n => Math.min(27, n + 2))}>A+</button></div>
      </div>}
      <div className="ds-canvas" ref={canvas}>
        {view === 'spread' && !ready && !failed && <iframe title="Book spread" className="spread-frame" sandbox="allow-scripts allow-same-origin" srcDoc={sketch}/>}
        {view === 'ebook' && <EbookPreview project={project} device={device} reader={reader} size={textSize}/>}
        <MeasuredPages delay={120} project={project} sectionId={current} title={view === 'spread' && ready ? 'Book spread' : undefined} hidden={view === 'ebook' || (view === 'spread' && !ready)} onLayout={onLayout} onPages={(n, e) => { setPages(n); setFailed(e); }}/>
      </div>
      {view === 'spread' && chapters.length > 0 && <div className="ds-pager">
        <button aria-label="Previous pages" disabled={!ready || spread <= 0} onClick={() => turnTo(spread - 1 - opening)}><ChevronLeft size={16}/></button>
        <span className="ds-where"><select aria-label="Chapter" value={current} onChange={e => { setTurned(0); select(e.target.value); }}>{chapters.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select><small>{ready ? `${shown.length > 1 ? 'Pages' : 'Page'} ${shown.map(i => i + 1).join('–')} of ${count}` : 'Setting your pages…'}</small></span>
        <button aria-label="Next pages" disabled={!ready || spread >= last} onClick={() => turnTo(spread + 1 - opening)}><ChevronRight size={16}/></button>
      </div>}
    </main>
    <aside className="ds-custom" aria-label="Customise">
      <div className="ds-head"><h2>Page layout</h2></div>
      <TrimSelect design={project.design} change={setDesign}/>
      <DesignControls design={project.design} change={setDesign}/>
      <Group title="Cover size"><CoverCard project={project} pages={pages} change={change}/></Group>
    </aside>
  </div>;
}

function CoverCard({ project, pages, change }: { project: StudioProject; pages: number | null; change: (fn: (p: StudioProject) => StudioProject) => void }) {
  const [binding, setBinding] = useState<'paperback' | 'hardcover'>('paperback');
  const paper = project.publishing?.paper || 'white';
  const head = <div className="cover-head"><div className="ds-seg small" role="group" aria-label="Binding">{(['paperback', 'hardcover'] as const).map(b => <button key={b} aria-pressed={binding === b} className={binding === b ? 'on' : ''} onClick={() => setBinding(b)}>{b === 'paperback' ? 'Paperback' : 'Hardcover'}</button>)}</div></div>;
  if (!pages) return <div className="cover-card">{head}<p className="cover-wait">Measuring pages…</p></div>;
  const inch = (n: number) => `${n.toFixed(3)} in`;
  const mm = (n: number) => `${(n * 25.4).toFixed(1)} mm`;
  if (binding === 'hardcover') {
    const count = pages + (pages % 2);
    return <div className="cover-card">{head}
      <dl>
        <div><dt>Pages</dt><dd>{count}</dd></div>
        <div><dt>Wrap</dt><dd>0.51 in<small>15 mm past each edge</small></dd></div>
        <div><dt>Spine hinge</dt><dd>0.4 in<small>10 mm each side</small></dd></div>
      </dl>
      <a className="cover-link" href="https://kdp.amazon.com/en_US/cover-calculator" target="_blank" rel="noopener noreferrer">Exact hardcover size on Amazon KDP</a>
    </div>;
  }
  const c = coverSize(project.design.trim, pages, paper);
  return <div className="cover-card">{head}
    <label>Paper<select aria-label="Paper" value={paper} onChange={e => change(p => ({ ...p, publishing: { ...(p.publishing || {}), paper: e.target.value as 'white' | 'cream' } }))}><option value="white">White</option><option value="cream">Cream</option></select></label>
    <dl>
      <div><dt>Pages</dt><dd>{c.pages}</dd></div>
      <div><dt>Spine width</dt><dd>{inch(c.spine)}<small>{mm(c.spine)}</small></dd></div>
      <div><dt>Full cover</dt><dd>{c.width.toFixed(3)} × {c.height.toFixed(3)} in<small>{mm(c.width)} × {mm(c.height)}</small></dd></div>
    </dl>
    <p className="cover-note">{c.spineText ? 'Spine text fits.' : 'Spine text needs 79+ pages.'} Amazon KDP paperback · 0.125 in bleed</p>
  </div>;
}
