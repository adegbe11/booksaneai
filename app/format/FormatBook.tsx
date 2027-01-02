'use client';
import {chooseStyle,formattedDocument} from '@/lib/studio/autoformat';
import {useEffect,useMemo,useRef,useState,type DragEvent} from 'react';
import Link from 'next/link';
import {ArrowRight,BookOpen,ChevronLeft,ChevronRight,Upload,Plus,LibraryBig} from 'lucide-react';
import {spreadHtml} from '@/components/studio/DesignStudio';
import {defaultCover} from '@/lib/studio/cover';
import {MANUSCRIPT_TYPES,openManuscript} from '@/lib/studio/manuscript';
import {documentHtml,newProject,type StudioProject} from '@/lib/studio/model';
import {listProjects,saveProject} from '@/lib/studio/store';
import {FONT_IDS,THEMES,chapterLabel,chapterOpening,fontFaceCss,fontStack,numberedHeading,resolveDesign,themeById,themeCss,unnumberedHeading} from '@/lib/studio/themes';
import {forgetTypedTitle,typedTitle} from '@/lib/studio/typed-title';
import ClothBook from '../ClothBook';
import {recall,remember} from '@/lib/studio/bookmark';
import {info} from '@/lib/studio/shelf';
import MyBooks from './MyBooks';
import Finish from '../compare/Finish';
import '../edition.css';
import '../finale.css';
import '../landing.css';
import '../compare/compare.css';
import './format.css';
import './paper.css';

const FONTS_CSS = fontFaceCss(FONT_IDS);
const LESSON = 'booksane-tutorial-book';
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const firstChapter = (p:StudioProject) => (p.sections.find(s => s.kind==='chapter')||p.sections[0])?.id||'';

/** The first lines of a chapter, short enough to draw once per style. */
function excerpt(book:StudioProject,id:string){
 const section = book.sections.find(s => s.id===id); if(!section)return '';
 const box = new DOMParser().parseFromString(documentHtml(formattedDocument(section,book.design)),'text/html').body; let size = 0;
 box.querySelectorAll('img,table').forEach(n => n.remove());
 [...box.children].forEach(n => { const length = n.textContent?.length||0; if(size>1100)n.remove(); size += length; });
 return box.innerHTML;
}

/** The open book. A new style is drawn behind the old one and swapped in when it is ready, so the pages never flash. */
function Spread({html,title}:{html:string;title:string}){
 const [layers,setLayers] = useState([html]);
 useEffect(() => setLayers(l => l[l.length-1]===html?l:l[0]===html?[html]:[l[0],html]),[html]);
 const shown = (h:string) => setLayers(l => l.includes(h)?l.slice(l.indexOf(h)):l);
 return <div className="fm-spread">{layers.map((h,i) => <iframe key={h} title={i===layers.length-1?title:''} aria-hidden={i<layers.length-1} tabIndex={-1} className={i?'is-next':''} sandbox="allow-scripts allow-same-origin" srcDoc={h}
  onLoad={e => { const fonts = e.currentTarget.contentDocument?.fonts; void Promise.race([fonts?.ready,new Promise(r => setTimeout(r,900))]).then(() => shown(h)); }}/>)}</div>;
}

export default function FormatBook(){
 const [mine,setMine]=useState<StudioProject[]>([]);
 useEffect(()=>{void listProjects().then(all=>setMine(all.filter(b=>!info(b.id).trash&&!info(b.id).archived).sort((a,b)=>b.updatedAt-a.updatedAt))).catch(()=>{});},[]);
 const picker = useRef<HTMLInputElement>(null), cover = useRef<HTMLDivElement>(null), strip = useRef<HTMLDivElement>(null), asked = useRef('');
 const [raw,setRaw] = useState<StudioProject|null>(null), [fixed,setFixed] = useState<StudioProject|null>(null), [book,setBook] = useState<StudioProject|null>(null);
 const [fixes,setFixes] = useState(0), [sample,setSample] = useState(false), [chapter,setChapter] = useState(''), [settled,setSettled] = useState('');
 const [done,setDone] = useState<StudioProject|null>(null), [error,setError] = useState(''), [busy,setBusy] = useState(false), [over,setOver] = useState(false), [kept,setKept] = useState(true), [narrow,setNarrow] = useState(false);
 const revision = useRef(0), saving = useRef<Promise<unknown>>(Promise.resolve()), untouched = useRef<StudioProject|null>(null);

 const open = (p:StudioProject) => { revision.current = p.revision; setBook(p); setSettled(p.title); setChapter(p.sections.find(s=>s.id===recall(p.id).section)?.id||firstChapter(p)); scrollTo(0,0); };

 useEffect(()=>{
  if(done)remember(done.id,{mode:'finish'});
  else if(book&&chapter)remember(book.id,{mode:'format',section:chapter});
 },[done?.id,book?.id,chapter]);
 const trySample = () => { const s = newProject(true), t = typedTitle(), p = t?{...s,title:t,subtitle:'',author:''}:s; setSample(true); open(asked.current?{...p,design:{...p.design,theme:asked.current}}:p); };

 useEffect(() => { const m = matchMedia('(max-width:760px)'), set = () => setNarrow(m.matches); set(); m.addEventListener('change',set); return () => m.removeEventListener('change',set); },[]);
 useEffect(() => {
  const q = new URLSearchParams(location.search), id = q.get('book'), style = THEMES.find(t => t.id===q.get('style'))?.id;
  if(!id&&q.has('sample')){ void lesson(); return; }
  if(!id){ if(style){ asked.current = style; trySample(); } return; }
  let live = true; setBusy(true);
  listProjects().then(all => { if(!live)return; const found = all.find(b => b.id===id); if(!found)throw Error(); const pos=recall(found.id);
  if(pos.mode && ['write','design','store','cover'].includes(pos.mode)){location.replace('/editor?design='+encodeURIComponent(found.id)+'&step='+pos.mode);return}
  if(found.cover&&pos.mode!=='format')setDone(found); else{ untouched.current = found; open(found); } })
   .catch(() => { if(live)setError('This book is not in this browser. Open your library or choose your file again.'); }).finally(() => { if(live)setBusy(false); });
  return () => { live = false; };
 },[]);

 // The book is saved as it changes, so closing the tab loses nothing.
 const keep = (p:StudioProject) => { const copy = {...p,revision:++revision.current,updatedAt:Date.now()}, job = saving.current.catch(() => {}).then(() => saveProject(copy)); saving.current = job; return job.then(() => copy); };
 useEffect(() => {
  if(!book||done||book===untouched.current)return; // opening a book is not an edit
  const timer = setTimeout(() => { setSettled(book.title); if(!sample)keep(book).then(() => setKept(true),() => setKept(false)); },400);
  return () => clearTimeout(timer);
 },[book,sample,done]);
 useEffect(() => { if(kept||done)return; const warn = (e:BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ''; }; addEventListener('beforeunload',warn); return () => removeEventListener('beforeunload',warn); },[kept,done]);

 useEffect(() => { const back = () => location.reload(); addEventListener('popstate',back); return () => removeEventListener('popstate',back); },[]);

 /** The cover swings open before the pages appear. */
 const swing = () => new Promise<void>(end => {
  const b = cover.current; if(!b||calm())return end();
  const from = performance.now(); b.classList.add('is-open');
  const step = (now:number) => { const t = Math.max(0,Math.min(1,(now-from)/850)), e = t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; b.style.setProperty('--open',e.toFixed(4)); b.style.setProperty('--ry',(-16*(1-e)).toFixed(2)+'deg'); if(t<1)requestAnimationFrame(step); else end(); };
  requestAnimationFrame(step); setTimeout(end,1400);
 });
 async function load(file:File,lesson=false){
  if(busy&&!lesson)return; setBusy(true); setError('');
  try{
   const m = await openManuscript(file,lesson?'':typedTitle()), style = asked.current;
   let stored = true; try{ await saveProject(m.source,true); }catch{ stored = false; }
   if(!book)await swing();
   if(!lesson)forgetTypedTitle(); else if(stored)localStorage.setItem(LESSON,m.source.id); setKept(stored); setSample(false); setRaw(m.backup?null:m.source); setFixed(m.backup?null:m.formatted); setFixes(m.fixes);
   open(style&&!m.backup?{...m.formatted,design:chooseStyle(m.formatted.design,style)}:m.formatted);
   history.replaceState(null,'',stored?'/format?book='+encodeURIComponent(m.source.id):'/format');
  }catch(e){ setError(e instanceof Error?e.message:'Could not read this manuscript.'); }
  finally{ setBusy(false); }
 }
 /** The tutorial's practice book. A visitor who comes back finds the one they already started. */
 async function lesson(){
  setBusy(true);
  try{
   const all = await listProjects().catch(() => []), started = all.find(b => b.id===localStorage.getItem(LESSON));
   if(started){ history.replaceState(null,'','/format?book='+encodeURIComponent(started.id)); setBusy(false); if(started.cover)setDone(started); else{ untouched.current = started; open(started); } return; }
   const r = await fetch('/site/tutorial/the-crossing.docx'); if(!r.ok)throw Error();
   await load(new File([await r.blob()],'The Crossing.docx'),true);
  }catch{ setError('The sample book could not open. Check your connection and try again.'); setBusy(false); }
 }
 /** An empty book that already has the title from the cover. */
 async function blank(){
  setBusy(true); setError('');
  const p = newProject(), title = typedTitle();
  try{ await saveProject({...p,title:title||p.title}); forgetTypedTitle(); location.assign('/editor?design='+encodeURIComponent(p.id)+'&step=write'); }
  catch{ setError('This browser could not save a new book. Check its storage settings and try again.'); setBusy(false); }
 }
 async function finish(){
  if(!book)return; setBusy(true); setError('');
  const ready = {...book,cover:book.cover||defaultCover()};
  try{ setDone(await keep(ready)); }catch{ setKept(false); setDone({...ready,revision:revision.current}); }
  setBusy(false);
 }
 const pick = (theme:string) => setBook(b => b&&{...b,design:chooseStyle(b.design,theme)});
 const original = !!book&&!!raw&&book.sections===raw.sections;
 const swap = () => { const next = original?fixed:raw; if(!next||!book)return; setBook({...book,sections:next.sections}); if(!next.sections.some(s => s.id===chapter))setChapter(firstChapter(next)); };

 const theme = book?.design.theme||'', sections = book?.sections, design = book?.design, author = book?.author;
 const html = useMemo(() => book?spreadHtml({...book,title:settled},chapter,narrow):'',[design,sections,author,settled,chapter,narrow]);
 const minis = useMemo(() => {
  if(!book||!sections)return [];
  const index = sections.findIndex(s => s.id===chapter), section = sections[index], heading = section?.title||'', text = excerpt(book,chapter);
  const n = sections.slice(0,index+1).filter(s => s.kind==='chapter'&&!unnumberedHeading(s.title)).length, numbered = section?.kind==='chapter'&&!numberedHeading(heading)&&!unnumberedHeading(heading);
  return THEMES.map(t => { const d = resolveDesign({theme:t.id,fontSize:11,lineHeight:1.5}); return {id:t.id,name:t.name,heading,label:numbered?chapterLabel(d.label,n):'',text:chapterOpening(text,d),css:`.mini-${t.id}{font-family:${fontStack(d.body)};${themeCss(d).replace(/\bh1\b/g,'b')}}`}; });
 },[sections,chapter,theme,design?.autoFormat]);
 const at = sections?.findIndex(s => s.id===chapter)??0, showing = !!book&&!done;
 useEffect(() => { const row = strip.current, on = row?.querySelector<HTMLElement>('[aria-pressed=true]'); if(row&&on)row.scrollTo({left:on.offsetLeft-(row.clientWidth-on.offsetWidth)/2,behavior:calm()?'auto':'smooth'}); },[theme,showing]);

 if(done)return <main className="atelier"><Finish key={done.id} home="/format" restored initial={done} back={p => { setDone(null); setRaw(null); setFixed(null); setSample(false); open(p); }}/></main>;

 const shelf = !book&&mine.length>0;
 const openSaved = (p:StudioProject) => {
  if(busy)return;
  const mode=recall(p.id).mode;
  location.assign(mode&&['write','design','store','cover'].includes(mode)?'/editor?design='+encodeURIComponent(p.id)+'&step='+mode:'/format?book='+encodeURIComponent(p.id));
 };
 const choose = () => picker.current?.click();
 const drop = {
  onDragOver:(e:DragEvent) => { e.preventDefault(); setOver(true); },
  onDragLeave:(e:DragEvent<HTMLElement>) => { if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setOver(false); },
  onDrop:(e:DragEvent) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if(f)void load(f); }
 };
 return <main className={'edition fm'+(book?' is-reading':'')+(over?' is-over':'')+(shelf?' has-books':'')} {...drop}>
 <header><div className="binding"><Link href="/" className="imprint"><BookOpen strokeWidth={1.6} size={31}/>BookSane</Link><Link className="library" href="/editor"><LibraryBig size={17}/> My library</Link></div></header>
 <input hidden ref={picker} type="file" aria-label="Your manuscript" accept={MANUSCRIPT_TYPES} onChange={e => { const f = e.target.files?.[0]; if(f)void load(f); e.target.value = ''; }}/>
 {!book?<section className="fin fm-start paper-desk">
  <div className="folio" onPointerMove={e=>{
   const b=cover.current;if(!b||busy||calm()||e.pointerType!=='mouse')return;
   const rect=e.currentTarget.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
   b.style.setProperty('--ry',(-22+16*x)+'deg');b.style.setProperty('--rx',(8-9*y)+'deg');b.style.setProperty('--gleam',x*100+'%');
  }} onPointerLeave={()=>{const b=cover.current;if(!busy)b?.removeAttribute('style')}}>
   <ClothBook book={cover} onEnter={()=>{if(!busy)void blank()}}><div className="fin-sheet fm-first" aria-hidden="true"/></ClothBook>
  </div>
  <div className="paper-copy">
  <h1>Format your <em>book.</em></h1>
  <p className="fm-intro">Type a title on the cover or drop your manuscript here.</p>
  {error&&<p role="alert">{error}</p>}
  <div className="fm-act"><button className="start" disabled={busy} onClick={choose}><Upload size={18}/>{busy?'Opening…':'Import manuscript'}</button><button className="start is-quiet" disabled={busy} onClick={() => void blank()}><Plus size={19}/>New book</button></div>
  <a className="fm-demo" href="/format?sample=1">Explore a sample book <ArrowRight size={16}/></a>
  </div>
 </section>:<section className="fm-room" aria-label="Your book">
  <style dangerouslySetInnerHTML={{__html:FONTS_CSS+minis.map(m => m.css).join('')}}/>
  <div className="fm-bar"><div><h1><span className="fm-sr">Format </span><input aria-label="Book title" value={book.title} maxLength={250} onChange={e => setBook({...book,title:e.target.value})}/></h1>
  {(sample||raw&&fixes>0)&&<p>{sample?'Sample book':<button className="fm-link" onClick={swap}>{original?'Use the cleaned text':fixes.toLocaleString('en-US')+(fixes===1?' fix':' fixes')+' made, see original'}</button>}</p>}</div>
  {sample?<button className="start" disabled={busy} onClick={choose}>Import Word file</button>:<button className="start" disabled={busy} onClick={() => void finish()}>Finish my book <ArrowRight size={18}/></button>}</div>
  {(error||!kept)&&<p className="fm-alert" role="alert">{error||'This browser could not save your book. Keep your original file, and finish your PDF or EPUB before you leave.'}</p>}
  {!!raw?.importReport?.messages.length&&<details className="fm-notes"><summary>{raw.importReport.messages.length} {raw.importReport.messages.length===1?'thing':'things'} to check from your file</summary><ul>{raw.importReport.messages.map((m,i) => <li key={i}>{m}</li>)}</ul></details>}
  <Spread html={html} title={themeById(theme).name+' pages'}/>
  <div className="fm-turn"><label className="style-auto"><input type="checkbox" checked={book.design.autoFormat??false} onChange={e=>setBook({...book,design:{...book.design,autoFormat:e.target.checked}})}/> Auto-format</label><button aria-label="Previous chapter" disabled={at<=0} onClick={() => setChapter(book.sections[at-1].id)}><ChevronLeft size={20}/></button>
  <select aria-label="Chapter" value={chapter} onChange={e => setChapter(e.target.value)}>{book.sections.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
  <button aria-label="Next chapter" disabled={at>=book.sections.length-1} onClick={() => setChapter(book.sections[at+1].id)}><ChevronRight size={20}/></button></div>
  <div className="fm-strip" ref={strip} role="group" aria-label="Book styles">{minis.map(m => <button key={m.id} aria-pressed={m.id===theme} aria-label={m.name+' style'} onClick={() => pick(m.id)}>
   <span className={'lk-paper mini-'+m.id} aria-hidden="true"><span className="lk-sheet chapter"><span className="section-head">{m.label&&<span className="section-label">{m.label}</span>}<b>{m.heading}</b></span><span dangerouslySetInnerHTML={{__html:m.text}}/></span></span>{m.name}</button>)}</div>
 </section>}
 {shelf&&<MyBooks books={mine} open={openSaved}/>}
 </main>;
}

