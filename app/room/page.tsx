'use client';
import {useEffect,useRef,useState} from 'react';
import {ManuscriptEditor} from '@/components/studio/ManuscriptEditor';
import Comments from '@/components/studio/Comments';
import ToolHeader from '@/components/site/ToolHeader';
import type {BookComment} from '@/lib/studio/comments';
import '@/components/studio/studio.css';
import '@/components/studio/skin.css';
import '@/components/studio/atelier.css';
import '@/components/studio/touch.css';
import '@/components/studio/calm.css';
import {listProjects,saveProject} from '@/lib/studio/store';
import {connect,mergeSections,secret} from '@/lib/studio/room';
import type {StudioProject,StudioSection} from '@/lib/studio/model';
import './room.css';

type Session={api:Awaited<ReturnType<typeof connect>>,base:StudioProject,version:string};
export default function Room(){
 const [books,setBooks]=useState<StudioProject[]>([]),[id,choose]=useState('');
 const [book,show]=useState<StudioProject>(),[index,select]=useState(0),[epoch,bump]=useState(0);
 const [status,say]=useState(''),[busy,wait]=useState(false),[conflict,stop]=useState(false);
 const [message,tell]=useState('');
 const current=useRef<StudioProject|undefined>(undefined),session=useRef<Session|undefined>(undefined);
 function start(s:Session){session.current=s;current.current=s.base;show(s.base);say('Synced')}
 useEffect(()=>{
  let alive=true;
  const token=location.hash.slice(1);
  async function init(){
   if(token){
    say('Opening shared book…');
    const api=await connect(token),data=await api.load();
    if(!data)throw Error('Room unavailable.');
    if(alive)start({api,...data,base:data.book});
   }else{
    const all=await listProjects();
    if(alive){setBooks(all);choose(new URLSearchParams(location.search).get('book')||all[0]?.id||'')}
   }
  }
  init().catch(e=>{if(alive)say(e.message)});
  return ()=>{alive=false};
 },[]);
 async function create(){
  const p=books.find(b=>b.id===id);if(!p)return;
  wait(true);say('Encrypting your book…');
  try{
   const token=secret(),api=await connect(token),version=await api.save(p,'new');
   if(!version)throw Error('Try creating another room.');
   history.replaceState(null,'','/room#'+token);start({api,base:p,version});
  }catch(e){say((e as Error).message)}finally{wait(false)}
 }
 const active=!!book;
 useEffect(()=>{
  if(!active||conflict)return;
  let alive=true,timer:ReturnType<typeof setTimeout>;
  const s=session.current!;
  async function sync(){
   try{
    const draft=current.current!;
    if(draft!==s.base){
     const v=await s.api.save(draft,s.version);
     if(!alive)return;
     if(v){s.version=v;s.base=draft;if(current.current===draft)say('Synced');return}
    }
    const remote=await s.api.load(s.version);
    if(!alive)return;
    const local=current.current!;
    if(remote){
     const merged=local===s.base?remote.book:mergeSections(s.base,local,remote.book);
     if(!merged){stop(true);say('You both changed this section. Save your copy before reopening the shared version.');return}
     s.base=remote.book;s.version=remote.version;
     current.current=merged;show(merged);
     if(JSON.stringify(local.sections[index])!==JSON.stringify(merged.sections[index]))bump(n=>n+1);
    }
    say(current.current===s.base?'Synced':'Saving…');
   }catch(e){if(alive)say((e as Error).message+' Your open draft is still here.')}
   finally{if(alive)timer=setTimeout(sync,document.hidden?10000:1800)}
  }
  timer=setTimeout(sync,1000);
  return ()=>{alive=false;clearTimeout(timer)};
 },[active,conflict,index]);
 useEffect(()=>{
  const guard=(e:BeforeUnloadEvent)=>{if(current.current!==session.current?.base){e.preventDefault();e.returnValue=''}};
  window.addEventListener('beforeunload',guard);return()=>window.removeEventListener('beforeunload',guard);
 },[]);
 function edit(patch:Partial<StudioSection>){change({sections:current.current!.sections.map((s,i)=>i===index?{...s,...patch}:s)})}
 function change(patch:{sections?:StudioSection[];comments?:BookComment[]}){
  const p=current.current!;
  const next={...p,...patch,revision:p.revision+1,updatedAt:Date.now()};
  current.current=next;show(next);if(!conflict)say('Saving…');
 }
 async function keep(){
  try{await saveProject({...current.current!,id:crypto.randomUUID(),updatedAt:Date.now()},true);tell('Saved a separate copy in your library.')}
  catch{tell('Could not save. Check browser storage.')}
 }
 return <main className="booksane-studio premium toolPage sharedBook"><ToolHeader/><div className="toolBody">
 {!book?<section className="toolCard"><h1>Write together</h1>
 <p>Create an encrypted cloud copy of a saved book. Send the link to a coauthor or editor, or open it on another device. You can both edit and leave comments.</p>
 <p>Anyone with the link can read and edit the whole book. Keep the link safe. Rooms expire after 30 days without edits. Your original stays on this device.</p>
 {books.length?<><select aria-label="Saved book" value={id} onChange={e=>choose(e.target.value)}>{books.map(b=><option key={b.id} value={b.id}>{b.title}</option>)}</select>
 <button className="toolButton" disabled={busy||!books.some(b=>b.id===id)} onClick={create}>Create free room</button></>:<a className="toolButton" href="/editor">Open your library</a>}
 <p role="status">{status}</p></section>:<>
 <div className="roomHead"><h1>{book.title}</h1>
 <button className="toolButton" onClick={()=>navigator.clipboard.writeText(location.href).then(()=>tell('Edit link copied. Only share it with trusted people.'),()=>tell('Copy the full address from your browser.'))}>Copy edit link</button>
 <button className="toolQuiet" onClick={keep}>Save a local copy</button></div>
 <p role="status">{[status,message].filter(Boolean).join(' · ')}</p>
 <p>Work in separate sections. Anyone with the link can edit. Save a local copy before 30 days of inactivity.</p>
 <div className="roomDesk"><div className="roomPage"><select aria-label="Section" value={index} onChange={e=>select(Number(e.target.value))}>{book.sections.map((s,i)=><option key={s.id} value={i}>{s.title}</option>)}</select>
 {book.sections[index]&&<ManuscriptEditor key={index+'-'+epoch} section={book.sections[index]} onTitle={title=>edit({title})} onDocument={document=>edit({document})}/>}</div>
 <aside className="toolCard"><h2>Comments</h2><Comments comments={book.comments} sections={book.sections} sectionId={book.sections[index]?.id||''} select={to=>select(Math.max(0,book.sections.findIndex(s=>s.id===to)))} change={comments=>change({comments})}/></aside></div>
 </>}
 </div></main>
}
