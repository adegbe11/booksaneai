'use client';
import {useEffect,useState,useMemo,useRef} from 'react';

import {ArrowRight, Upload, ArrowLeft} from 'lucide-react';
import {saveProject} from "@/lib/studio/store";
import {projectWords,newProject, type StudioProject} from '@/lib/studio/model';
import {THEMES,themeById} from '@/lib/studio/themes';
import {spreadHtml} from '@/components/studio/DesignStudio';
import Finish from './Finish';
import {autofix} from '@/lib/studio/autofix';
import {typedTitle,forgetTypedTitle} from '@/lib/studio/typed-title';
import './compare.css';

function Proof({book,id,chapter,choose,pending}:{book:StudioProject;id:string;chapter:string;choose:()=>void;pending:boolean}){
 const theme=themeById(id);
 const frame=useRef<HTMLIFrameElement>(null);
 function fit(){
  const el=frame.current;
  if(el)el.contentWindow?.postMessage({type:'book-preview-size',width:el.clientWidth,height:el.clientHeight},'*');
 }
 useEffect(()=>{
  const observer=new ResizeObserver(fit);
  if(frame.current)observer.observe(frame.current);
  return ()=>observer.disconnect()
 },[]);
 const html=useMemo(()=>spreadHtml({...book,design:{...book.design,theme:id}},chapter,true),[book,id,chapter]);
 return <article><header><div><h2>{theme.name}</h2><p>{theme.genre}</p></div><button disabled={pending} onClick={choose}>Use {theme.name} <ArrowRight size={16}/></button></header>
 <iframe ref={frame} onLoad={fit} title={theme.name+' opening page'} sandbox="allow-scripts allow-same-origin" srcDoc={html}/>
 <p>{theme.description}</p></article>
}
export default function Compare(){
 const [book,setBook]=useState<StudioProject|null>(null),[chapter,setChapter]=useState('');
 const [pair,setPair]=useState(['literary','heritage']),[error,fail]=useState(''),[busy,setBusy]=useState(false);
 const [restored,restore]=useState(false);
 const [ready,finish]=useState<StudioProject|null>(null),[raw,original]=useState<StudioProject|null>(null);
 const [fixes,total]=useState(0);
 const [sourceName,nameSource]=useState(''),[wanted,want]=useState('');
 const [draft,setDraft]=useState(false);
 const [dragging,drag]=useState(false);
 useEffect(()=>{
  if(!draft||ready)return;
  const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=''};
  window.addEventListener('beforeunload',warn);
  return ()=>window.removeEventListener('beforeunload',warn)
 },[draft,ready]);
 const picker=useRef<HTMLInputElement>(null),picked=useRef('');
 function show(p:StudioProject){setBook(p);setChapter((p.sections.find(s=>s.kind==='chapter')||p.sections[0])?.id||'')}
 useEffect(()=>{
  const asked=new URLSearchParams(location.search),id=asked.get('book'),style=THEMES.find(t=>t.id===asked.get('style'))?.id;
  if(style){picked.current=style;setPair([style,style==='literary'?'heritage':'literary'])}
  if(!id){const sample=newProject(true),title=typedTitle();want(title);show(title?{...sample,title,subtitle:'',author:''}:sample);return}
  let active=true;
  setBusy(true);
  import('@/lib/studio/store').then(m=>m.listProjects()).then(books=>{
   if(!active)return;
   const saved=books.find(b=>b.id===id);
   if(!saved)throw Error();
   nameSource(saved.title);show(saved);restore(true);finish(saved);setPair([saved.design.theme,saved.design.theme==='heritage'?'literary':'heritage'])
  }).catch(()=>{if(active)fail('This book is unavailable in this browser. Open your library or import a manuscript.')}).finally(()=>{if(active)setBusy(false)});
  return ()=>{active=false}
 },[]);

 async function load(file:File){
  setBusy(true);fail('');
  if(draft&&!confirm('Replace the current preview? Unsaved layout changes will be lost.')){setBusy(false);return}
  try{
   if(!file.size)throw Error('This file is empty. Choose a manuscript with text.');
   if(file.size>20*1024*1024)throw Error('This file exceeds 20 MB. Compress large images and try again.');
   if(!/\.(docx|xml|txt|booksane)$/i.test(file.name))throw Error('Choose a Word (.docx), text (.txt), BookSane XML or .booksane file.');
   const {importFile}=await import('@/lib/studio/import');
   const source={...await importFile(file),id:crypto.randomUUID(),revision:0,updatedAt:Date.now()};
   if(!source.sections.length||(/\.txt$/i.test(file.name)&&!projectWords(source)))throw Error('No manuscript text found. Check your file and try again.');
   const backup=/\.booksane$/i.test(file.name);
   const title=typedTitle();if(title&&!backup)source.title=title;
   const result=backup?{project:source,report:{total:0}}:autofix(source);
   let stored=true;
   forgetTypedTitle();
   try{await saveProject(source,true)}catch{stored=false;fail('This browser could not save the import. Keep your original file and download an editable backup before leaving.')}
   window.history.replaceState(null,'',stored?'/compare?book='+encodeURIComponent(source.id):'/compare');
   setDraft(!stored);nameSource(title&&!backup?title:file.name);restore(false);original(backup?null:source);
   total(result.report.total);show(result.project);
   const first=result.project.design.theme,other=first==='heritage'?'literary':'heritage';setPair(picked.current&&picked.current!==first?[picked.current,first]:[first,other])
  }catch(e){fail(e instanceof Error&&/^(This file|Choose a Word|No manuscript)/.test(e.message)?e.message:'Could not read this manuscript. Check the file format and try saving a fresh copy.')}
  finally{setBusy(false)}
 }
 function choose(theme:string){
  restore(false);if(book)finish({...book,design:{...book.design,theme}})
 }
 if(ready)return <main className="atelier"><Finish restored={restored} initial={ready} back={changed=>{setDraft(true);nameSource(changed.title);show(changed);original(null);finish(null)}}/></main>
 return <main className={'atelier compareHome'+(dragging?' dropping':'')} onDragOver={e=>{e.preventDefault();drag(true)}} onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))drag(false)}} onDrop={e=>{e.preventDefault();drag(false);if(!busy&&e.dataTransfer.files[0])void load(e.dataTransfer.files[0])}}>
 <nav><a href="/"><ArrowLeft size={17}/> BookSane</a><a href="/editor">Open library <ArrowRight size={16}/></a></nav>
 <input hidden ref={picker} type="file" accept=".docx,.txt,.xml,.booksane" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value=''}}/>
 <div className="compareIntro">
 <div><h1>{sourceName?'Choose a layout':wanted?'Format '+wanted:'Format your manuscript'}</h1>
 <p>{sourceName||'Try the sample below or bring your own book.'}</p>
 <p>{sourceName&&book?projectWords(book).toLocaleString()+' words · '+book.sections.length+' sections · '+(draft?'Unsaved preview':'Original saved in this browser'):'Choose a style to preview your paperback and ebook.'}</p></div>
 <div className="fileSlot"><button disabled={busy} onClick={()=>picker.current?.click()}><Upload size={18}/>{busy?'Opening…':sourceName?'Import another book':'Import manuscript'}</button>
 <p>Drop a DOCX, TXT, BookSane XML or backup here</p><p>Up to 20 MB · Stored locally on import</p></div></div>
 {raw?.importReport&&raw.importReport.messages.length>0&&<details className="importNotes" open><summary>Review your import ({raw.importReport.messages.length})</summary><ul>{raw.importReport.messages.map((m,i)=><li key={i}>{m}</li>)}</ul></details>}
 {raw&&<div className="fixbar"><span>{raw.importReport?.filename||raw.title} · {book===raw?'Original manuscript':fixes+' automatic adjustments'}</span><button disabled={busy} onClick={()=>show(book===raw?autofix(raw).project:raw)}>{book===raw?'Apply formatting':'Show original'}</button></div>}
 {error&&<p role="alert">{error}</p>}
 {book&&<><section aria-label="Preview settings">
 <label>Chapter<select value={chapter} onChange={e=>setChapter(e.target.value)}>{book.sections.map(s=><option key={s.id} value={s.id}>{s.title}</option>)}</select></label>
 {pair.map((id,i)=><label key={i}>Style {i?'B':'A'}<select value={id} onChange={e=>setPair(pair.map((v,j)=>i===j?e.target.value:v))}>{THEMES.map(t=><option key={t.id} disabled={pair[1-i]===t.id} value={t.id}>{t.name} · {t.genre}</option>)}</select></label>)}</section>
 <div className="proofs">{pair.map(id=><Proof key={id} book={book} id={id} chapter={chapter} pending={busy} choose={()=>choose(id)}/>)}</div></>}
 </main>
}
