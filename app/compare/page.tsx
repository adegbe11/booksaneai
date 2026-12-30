'use client';
import {useEffect,useState,useMemo,useRef} from 'react';
import Link from 'next/link';
import {ArrowRight, Upload, ArrowLeft} from 'lucide-react';
import {newProject, type StudioProject} from '@/lib/studio/model';
import {THEMES,themeById} from '@/lib/studio/themes';
import {spreadHtml} from '@/components/studio/DesignStudio';
import Finish from './Finish';
import {autofix} from '@/lib/studio/autofix';
import './compare.css';

function Proof({book,id,chapter,choose,pending}:{book:StudioProject;id:string;chapter:string;choose:()=>void;pending:boolean}){
 const theme=themeById(id);
 const html=useMemo(()=>spreadHtml({...book,design:{...book.design,theme:id}},chapter,true),[book,id,chapter]);
 return <article><header><div><h2>{theme.name}</h2><p>{theme.genre}</p></div><button disabled={pending} onClick={choose}>Use {theme.name} <ArrowRight size={16}/></button></header>
 <iframe title={theme.name+' opening page'} sandbox="allow-scripts" srcDoc={html}/>
 <p>{theme.description}</p></article>
}
export default function Compare(){
 const [book,setBook]=useState<StudioProject|null>(null),[chapter,setChapter]=useState('');
 const [pair,setPair]=useState(['literary','heritage']),[error,fail]=useState(''),[busy,setBusy]=useState(false);
 const [restored,restore]=useState(false);
 const [ready,finish]=useState<StudioProject|null>(null),[raw,original]=useState<StudioProject|null>(null);
 const [fixes,total]=useState(0);
 const picker=useRef<HTMLInputElement>(null);
 function show(p:StudioProject){setBook(p);setChapter((p.sections.find(s=>s.kind==='chapter')||p.sections[0])?.id||'')}
 useEffect(()=>{
  const id=new URLSearchParams(location.search).get('book');
  if(!id){show(newProject(true));return}
  let active=true;
  setBusy(true);
  import('@/lib/studio/store').then(m=>m.listProjects()).then(books=>{
   if(!active)return;
   const saved=books.find(b=>b.id===id);
   if(!saved)throw Error();
   show(saved);restore(true);finish(saved);setPair([saved.design.theme,saved.design.theme==='heritage'?'literary':'heritage'])
  }).catch(()=>{if(active)fail('This book is unavailable in this browser. Open your library or import a manuscript.')}).finally(()=>{if(active)setBusy(false)});
  return ()=>{active=false}
 },[]);

 async function load(file:File){
  setBusy(true);fail('');
  try{const {importFile}=await import('@/lib/studio/import');const source=await importFile(file);const result=autofix(source);window.history.replaceState(null,"","/compare");original(source);total(result.report.total);show(result.project);const first=result.project.design.theme;setPair([first,first==='heritage'?'literary':'heritage'])}
  catch{fail('Could not read this manuscript. Choose a DOCX, plain text or BookSane XML file.')}
  finally{setBusy(false)}
 }
 function choose(theme:string){
  restore(false);if(book)finish({...book,design:{...book.design,theme}})
 }
 if(ready)return <main className="atelier"><Finish restored={restored} initial={ready} back={changed=>{setBook(changed);original(null);finish(null)}}/></main>
 return <main className="atelier">
 <nav><Link href="/"><ArrowLeft size={17}/> Booksane</Link><input hidden ref={picker} type="file" accept=".docx,.txt,.xml" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value=''}}/><button disabled={busy} onClick={()=>picker.current?.click()}><Upload size={16}/> Import DOCX, TXT or XML</button></nav>
 <div className="intro"><small>THE DESIGN ROOM</small><h1>One chapter, two styles.</h1><p>Import a manuscript or try the sample. All styles and exports are free.</p><Link style={{display:"inline-flex",fontSize:16,marginTop:12}} href="/press">Batch export saved books →</Link></div>
 {raw&&<div className="fixbar"><span>{raw.importReport?.filename||raw.title} · {book===raw?'Original manuscript':fixes+' automatic adjustments'}</span><button disabled={busy} onClick={()=>show(book===raw?autofix(raw).project:raw)}>{book===raw?'Apply formatting':'Show original'}</button></div>}
 {error&&<p role="alert">{error}</p>}
 {book&&<><section aria-label="Preview settings">
 <label>Chapter<select value={chapter} onChange={e=>setChapter(e.target.value)}>{book.sections.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
 {pair.map((id,i)=><label key={i}>Style {i?'B':'A'}<select value={id} onChange={e=>setPair(pair.map((v,j)=>i===j?e.target.value:v))}>{THEMES.map(t=><option key={t.id} disabled={pair[1-i]===t.id} value={t.id}>{t.name} · {t.genre}</option>)}</select></label>)}</section>
 <div className="proofs">{pair.map(id=><Proof key={id} book={book} id={id} chapter={chapter} pending={busy} choose={()=>choose(id)}/>)}</div></>}
 </main>
}
