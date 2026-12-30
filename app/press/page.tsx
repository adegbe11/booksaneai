'use client';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {listProjects} from '@/lib/studio/store';
import {projectWords,type StudioProject} from '@/lib/studio/model';
import {analyzeBook} from '@/lib/studio/analysis';
import {batchExport} from '@/lib/studio/batch';
import {ebookCoverBase64} from '@/lib/studio/cover';
import ToolHeader from '@/components/site/ToolHeader';
import './press.css';

export default function Press(){
 const [books,show]=useState<StudioProject[]>([]),[ids,pick]=useState<string[]>([]);
 const [local,setLocal]=useState(true);
 useEffect(()=>{fetch('/api/publish/pdf').then(r=>r.json()).then(d=>setLocal(!!d.localPrint)).catch(()=>{})},[]);
 const [busy,wait]=useState(false),[pdf,print]=useState(false),[status,say]=useState('Loading library…');
 useEffect(()=>{listProjects().then(rows=>{show(rows.sort((a,b)=>b.updatedAt-a.updatedAt));say(rows.length?'':'Save a book in Studio to see it here.')}).catch(()=>say('Unable to access the local library. Check browser storage.'))},[]);
 async function download(){
  wait(true);
  try{
   const result=await batchExport(books.filter(b=>ids.includes(b.id)),ebookCoverBase64,say,pdf?async b=>{
    const response=await fetch('/api/publish/pdf',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
    if(!response.ok)throw Error('Print PDF unavailable. Try again from Studio.');
    return response.blob()
   }:undefined);
   const link=document.createElement('a');link.download='BookSane-library.zip';link.href=URL.createObjectURL(result.blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000);
   say(result.incomplete?result.incomplete+' incomplete. See Review.txt in the download.':'Download started. Keep your editable backups private.');
  }catch{say('Could not package this selection. Try fewer books.')}finally{wait(false)}
 }
 return <main className="toolPage press"><ToolHeader/><div className="toolBody">
 <h1>Batch export</h1><p>Choose books saved in this browser. Download their EPUBs, available covers, editable backups and a manuscript report together.</p>
 <div className="pressDesk"><div><button className="toolQuiet" disabled={busy||!books.length} onClick={()=>pick(ids.length===books.length?[]:books.map(b=>b.id))}>{ids.length===books.length&&books.length?'Clear selection':'Select all'}</button>
 {books.map(b=>{const a=analyzeBook(b);return <article className="toolCard" key={b.id}><label><input type="checkbox" disabled={busy} checked={ids.includes(b.id)} onChange={e=>pick(e.target.checked?[...ids,b.id]:ids.filter(i=>i!==b.id))}/><span><b>{b.title||'Untitled book'}</b><br/>{[b.author,projectWords(b).toLocaleString()+' words',a.chapters+(a.chapters===1?' chapter':' chapters')].filter(Boolean).join(' · ')}</span></label>
 {!!a.notes.length&&<details><summary>{a.notes.length} {a.notes.length===1?'item':'items'} to review</summary>{a.notes.map((note,i)=><p key={i}>{note.message}</p>)}</details>}<div className="toolLinks"><Link href={'/compare?book='+encodeURIComponent(b.id)}>Review book</Link><Link href={'/room?book='+encodeURIComponent(b.id)}>Collaborate</Link></div></article>})}</div>
 <aside className="toolCard"><h2>Export options</h2>{local?<p>For print interiors, open Review book and choose Print or save as PDF.</p>:<label><input type="checkbox" disabled={busy} checked={pdf} onChange={e=>print(e.target.checked)}/>Include print interiors</label>}<p>{pdf?'Each selected manuscript will be sent to the BookSane PDF server.':'EPUBs and backups are generated on this device.'}</p><button className="toolButton" disabled={busy||!ids.length} onClick={download}>Download ZIP · {ids.length} selected</button><p role="status">{status}</p></aside></div></div></main>
}
