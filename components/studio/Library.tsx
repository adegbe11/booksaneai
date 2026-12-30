'use client';

import Link from 'next/link';
import { ArrowRight, BookOpen, Library as LibraryIcon, Loader2, PenLine, Search, Plus, Upload } from 'lucide-react';
import { projectWords, type StudioProject } from '@/lib/studio/model';
import { themeById, fontStack, FONTS } from '@/lib/studio/themes';
import {useState} from 'react';
import './library.css';

const COVERS = ['#2f8a62', '#e4572e', '#2f4b7a', '#b7832f', '#7a3e5d', '#256f4f', '#c4553b', '#3d6b8a'];
function hue(id: string) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return COVERS[h % COVERS.length]; }
function when(t: number) {
  const days = Math.floor((Date.now() - t) / 86400000);
  return days <= 0 ? 'Edited today' : days === 1 ? 'Edited yesterday' : days < 7 ? `Edited ${days} days ago` : `Edited ${new Date(t).toLocaleDateString()}`;
}
const chunk = <T,>(list: T[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));

function Cover({ book, open }: { book: StudioProject; open: () => void }) {
  const t = themeById(book.design.theme);
  const font = FONTS[t.heading].kind === 'script' ? t.body : t.heading;
  const colour = hue(book.id);
  const w = projectWords(book);
  return <button className="folio-book" onClick={open} aria-label={`${book.title} by ${book.author || 'you'}, ${w.toLocaleString()} words`}>
    {book.cover?.thumb ? <span className="folio-cover has-art"><img src={book.cover.thumb} alt=""/><span className="folio-spine"/></span> : <span className="folio-cover" style={{ background: colour }}>
      <span className="folio-spine"/>
      <span className="folio-cover-title" style={{ fontFamily: fontStack(font) }}>{book.title}</span>
      <span className="folio-cover-rule"/>
      <span className="folio-cover-author">{book.author || 'Your name'}</span>
    </span>}
    <span className="folio-tag"><strong>{book.title}</strong><small>{w.toLocaleString()} words · {when(book.updatedAt)}</small></span>
  </button>;
}

export default function Library({ projects, loading, query, setQuery, create, drop, importBook, sample, boxSet, open }: {
  projects: StudioProject[]; loading: boolean; query: string; setQuery: (q: string) => void; open: (b: StudioProject) => void;
  drop:(file:File)=>void; create: () => void; importBook: () => void; sample: () => void; boxSet: () => void;
}) {
  const returning = projects.length > 0;
  const shown = projects.filter(p => `${p.title} ${p.author}`.toLowerCase().includes(query.toLowerCase()));
  const [sort,order]=useState('recent');
  const [over,highlight]=useState(false);
  shown.sort((a,b)=>sort==='title'?a.title.localeCompare(b.title):sort==='length'?projectWords(b)-projectWords(a):b.updatedAt-a.updatedAt);
  const recent=projects.reduce<StudioProject|undefined>((last,b)=>!last||last.updatedAt<b.updatedAt?b:last,undefined);
  return <main className={'folioLibrary'+(over?' dragBook':'')} onDragOver={e=>{e.preventDefault();highlight(true)}} onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))highlight(false)}} onDrop={e=>{e.preventDefault();highlight(false);if(e.dataTransfer.files[0])drop(e.dataTransfer.files[0])}}>
    <header><Link href="/"><BookOpen size={24}/>BookSane</Link><Link href="/book-formatting-guide">Formatting guide <ArrowRight size={15}/></Link></header>
    <div className="folioInner">
    <div className="folioTitle"><h1>Library</h1><div>
    <button onClick={importBook}><Upload size={16}/>Import manuscript</button>
    <button className="libCreate" onClick={create}><Plus size={18}/>Create a book</button></div></div>
    {loading?<p role="status"><Loader2 size={18}/> Opening your library…</p>:<>
    <section className="folioSpot">
      <div><small>{recent?'Continue writing':'Explore a sample book'}</small>
      <h2>{recent?recent.title:'The Art of Paying Attention'}</h2>
      <p>{recent?[recent.author, projectWords(recent).toLocaleString()+' words',when(recent.updatedAt)].filter(Boolean).join(' · '):'Open a working manuscript. Edit a chapter, change its typography and see how it reads on paper and on screen.'}</p>
      <button onClick={recent?()=>open(recent):sample}>{recent?'Continue writing':'Open sample book'}<ArrowRight size={17}/></button></div>
      <div className="folioArt" aria-hidden="true"><div className="folioVolume">
      {recent?.cover?.thumb?<img src={recent.cover.thumb} alt=""/>:<><span>{recent?.title||'The Art of Paying Attention'}</span><i>✧</i><small>{recent?.author||(!recent?'Alex Morgan':'')}</small></>}
      </div></div>
    </section>
    <section aria-label="Your library">
     <div className="folioTools"><h2>{returning?'Your books':'Bring your manuscript'}</h2>
     {returning&&<><label><Search size={16}/><input aria-label="Search books" placeholder="Search title or author" value={query} onChange={e=>setQuery(e.target.value)}/></label>
     <select aria-label="Sort books" value={sort} onChange={e=>order(e.target.value)}><option value="recent">Recently edited</option><option value="title">Title</option><option value="length">Word count</option></select></>}</div>
     {!returning?<button className="folioDrop" onClick={importBook}><Upload size={19}/>Drop a Word document, text file or BookSane backup here</button>:!shown.length?<p>No books found. <button onClick={()=>setQuery('')}>Clear search</button></p>:<div className="folioGrid">{shown.map(b=><Cover key={b.id} book={b} open={()=>open(b)}/>)}</div>}
    </section>
    <footer>{returning&&<button onClick={sample}><BookOpen size={16}/>Open sample book</button>}
    {projects.length>=2&&<button onClick={boxSet}><LibraryIcon size={16}/>Make a box set</button>}
    <Link href="/press">Batch export</Link><Link href="/production">Production tools</Link><Link href="/room">Collaborate</Link></footer>
    <p className="folioNote">Books stay in this browser on this device. Save an editable backup before switching devices.</p></>}
    </div>
  </main>;
}
