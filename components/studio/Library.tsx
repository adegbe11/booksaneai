'use client';
import {bindingColor} from '@/lib/studio/bindings';
import Link from 'next/link';
import {useState,useRef,useEffect,useMemo} from 'react';
import {BookOpen,Plus,Upload,Search,LayoutGrid,List,MoreHorizontal,X,Download,Trash2,Undo2,Check,Folder,ArrowDownWideNarrow,ChevronDown,Archive,Cloud,ArrowRight,Pencil} from 'lucide-react';
import {projectWords,type StudioProject} from '@/lib/studio/model';
import {info,updateShelf,type ShelfInfo} from '@/lib/studio/shelf';
import './library.css';

const colors=['#144f43','#6e2631','#293e67','#8c4624','#51304b','#203c42'];
function Jacket({book}:{book:StudioProject}){
 const art=book.cover?.thumb||book.cover?.image;
 const hash=Array.from(book.id).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
 return <span aria-hidden="true" className="alcove-cover" data-binding={book.binding} style={{'--cloth':bindingColor(book.binding)??colors[hash%colors.length]} as React.CSSProperties}>
 {art?<img alt="" src={art} loading="lazy"/>:<span><b>{book.title||'Untitled'}</b><i/><small>{book.author}</small></span>}</span>
}
function backup(p:StudioProject){
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:'application/json'}));
 link.download=(p.title.replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'Book')+'.booksane';
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000);
}
export default function Library({ projects, loading, query, setQuery, create, drop, importBook, sample, boxSet, open }: {
  projects: StudioProject[]; loading: boolean; query: string; setQuery: (q: string) => void; open: (b: StudioProject) => void;
  drop:(file:File)=>void; create: () => void; importBook: () => void; sample: () => void; boxSet: () => void;
}) {

 const [searching,setSearching]=useState(false);
 const searchToggle=useRef<HTMLButtonElement>(null);
 function closeSearch(){setQuery('');setSearching(false);searchToggle.current?.focus()}
 const filters=['All books','Drafts','Finished','Archive','Trash'];
 const [filter,setFilter]=useState('All books'),[sort,order]=useState('recent'),[list,toggle]=useState(false);
 const [active,manage]=useState<StudioProject|null>(null),[collection,setCollection]=useState(''),[over,highlight]=useState(false);
 const [notice,say]=useState('');
 const dialog=useRef<HTMLDialogElement>(null);

 const [page,go]=useState(0),[name,setName]=useState(''),[last,setLast]=useState(''),[revision,refresh]=useState(0);
 const profile=useRef<HTMLDialogElement>(null);
 useEffect(()=>{try{setName(localStorage.getItem('bs:name')||'');setLast(localStorage.getItem('bs:last')||'');toggle(localStorage.getItem('bs:library-view')==='list')}catch{}},[]);
 function view(value:boolean){toggle(value);try{localStorage.setItem('bs:library-view',value?'list':'shelf')}catch{}}
 const books=useMemo(()=>projects.map(p=>({p,m:info(p.id),words:projectWords(p)})),[projects,revision]);
 const available=books.filter(b=>!b.m.trash&&!b.m.archived);
 const recent=available.find(b=>b.p.id===last)?.p||available[0]?.p;
 const first=name.trim().split(/\s+/)[0];
 useEffect(()=>go(0),[filter,sort,query]);

 const groups=Array.from(new Set(available.map(b=>b.m.collection).filter(Boolean) as string[])).sort();
 const shown=books.filter(({p,m})=>(filter==='Trash'?m.trash:filter==='Archive'?m.archived&&!m.trash:!m.trash&&!m.archived&&(filter==='All books'||(filter==='Drafts'&&!m.finished)||(filter==='Finished'&&m.finished)||filter==='group:'+m.collection&&!!m.collection))
 &&[p.title||'Untitled',p.author,p.importReport?.filename].some(v=>v?.toLowerCase().includes(query.trim().toLowerCase())));
 const lengths=new Map(books.map(b=>[b.p.id,b.words]));
 shown.sort(({p:a},{p:b})=>sort==='title'?a.title.localeCompare(b.title):sort==='length'?lengths.get(b.id)!-lengths.get(a.id)!:b.updatedAt-a.updatedAt);
 const pages=Math.max(1,Math.ceil(shown.length/20)),current=Math.min(page,pages-1);
 function flip(n:number){go(n);document.querySelector('.alcove-tools')?.scrollIntoView({block:'start'})}
 function settings(p:StudioProject){manage(p);setCollection(info(p.id).collection||'');say('');dialog.current?.showModal()}
 function change(patch:ShelfInfo,message:string){
  if(!active)return;
  try{updateShelf(active.id,patch);refresh(n=>n+1);dialog.current?.close();manage(null);say(message);
   if(filter.startsWith('group:')&&shown.length===1)setFilter('All books')
  }catch{say('Could not save this change. Check browser storage.')}
 }
 const meta=active?info(active.id):{};
 return <main className={'alcove'+(over?' dropping':'')} onDragOver={e=>{e.preventDefault();highlight(true)}} onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))highlight(false)}} onDrop={e=>{e.preventDefault();highlight(false);if(e.dataTransfer.files[0])drop(e.dataTransfer.files[0])}}>
 <header><Link href="/format"><BookOpen size={26}/>BookSane</Link>
 <details className="library-tools" onKeyDown={e=>{if(e.key==='Escape'){e.currentTarget.open=false;e.currentTarget.querySelector('summary')?.focus()}}}
 onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))e.currentTarget.open=false}}>
 <summary>Tools</summary>
 <div onClick={e=>{if((e.target as Element).closest('button,a'))e.currentTarget.closest('details')!.open=false}}>
 <Link href="/learn#Format">Formatting guide</Link>
 {!!books.length&&<button onClick={sample}>Open sample book</button>}
 {available.length>=2&&<button onClick={boxSet}>Make a box set</button>}
 <Link href="/press">Batch export</Link><Link href="/production">Production tools</Link><Link href="/room">Collaborate</Link>
 <p>Books stay in this browser. Download a backup before switching devices.</p>
 </div></details></header>
 <section className="reading-room">
 <div><button className="greet" aria-label="Personalise your greeting" onClick={()=>profile.current?.showModal()}>{first?'Welcome back, '+first:recent?'Welcome back':'Welcome to BookSane'} <Pencil size={13}/></button>
 <h1>{recent?recent.title||'Untitled':'Your writing room'}</h1>
 {recent?<button className="resume" onClick={()=>open(recent)}>Continue writing <ArrowRight size={16}/></button>:<button className="resume" onClick={sample}>Open sample book <ArrowRight size={16}/></button>}</div>
 </section>
 <dialog ref={profile}><form onSubmit={e=>{e.preventDefault();const n=String(new FormData(e.currentTarget).get('name')||'').trim();setName(n);try{localStorage.setItem('bs:name',n)}catch{}profile.current?.close()}}>
 <label htmlFor="authorName">What should we call you?</label><input id="authorName" name="name" defaultValue={name} key={name} maxLength={32} placeholder="First name"/><button className="ink">Save</button><button type="button" onClick={()=>profile.current?.close()}>Cancel</button></form></dialog>
 <div className="alcove-title"><h2>My library <small>{available.length} {available.length===1?'book':'books'}</small></h2><div><button onClick={importBook}><Upload size={16}/>Import</button><button className="ink" onClick={create}><Plus size={18}/>New book</button></div></div>
 {loading?<p>Opening your library…</p>:<>
 {!!books.length&&<>
 <div className={'alcove-tools library-bar'+(searching?' searching':'')}>
 <div className="book-filters">
 {filters.map(f=><button key={f} onClick={()=>setFilter(f)} aria-pressed={filter===f}>{f}</button>)}
 <span className="filter-picker"><select aria-label="Filter books" value={filter} onChange={e=>setFilter(e.target.value)}>
 {filters.map(f=><option key={f}>{f}</option>)}
 {!!groups.length&&<optgroup label="Collections">{groups.map(g=><option key={g} value={'group:'+g}>{g}</option>)}</optgroup>}</select><ChevronDown size={15}/></span>
 {!!groups.length&&<select className="group-picker" aria-label="Collections" value={filter.startsWith('group:')?filter:''} onChange={e=>setFilter(e.target.value||'All books')}><option value="">Collections</option>{groups.map(g=><option key={g} value={'group:'+g}>{g}</option>)}</select>}
 </div>
 <div className="book-controls">
 <div className="book-search">
 <button ref={searchToggle} title="Search books" aria-label="Search library" aria-expanded={searching} onClick={()=>searching?closeSearch():setSearching(true)}><Search size={18}/></button>
 {searching&&<><input autoFocus aria-label="Search books" placeholder="Title or author" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')closeSearch()}}/><button aria-label="Close search" onClick={closeSearch}><X size={16}/></button></>}
 </div>
 {projects.length>1&&<span className="book-sort"><ArrowDownWideNarrow size={17}/><span>{sort==='recent'?'Sort':sort==='title'?'Title':'Words'}</span><select aria-label="Sort books" value={sort} onChange={e=>order(e.target.value)}><option value="recent">Recently edited</option><option value="title">Title</option><option value="length">Word count</option></select></span>}
 <div className="book-views" role="group" aria-label="Library layout"><button aria-label="Shelf view" aria-pressed={!list} onClick={()=>view(false)}><LayoutGrid size={16}/></button><button aria-label="List view" aria-pressed={list} onClick={()=>view(true)}><List size={18}/></button></div>
 </div></div></>}
 {notice&&!active&&<p role="status">{notice}</p>}
 {!books.length?<button className="first-import" onClick={importBook}>Drop a manuscript or BookSane backup here</button>:
 !shown.length?<section className="alcove-none">{query?<><p>No matching books</p><button onClick={()=>setQuery('')}>Clear search</button></>:filter==='Trash'?'Trash is empty.':filter==='Archive'?'No archived books.':'No books here yet. Use the ••• menu on a book to organise it.'}</section>:
 <section aria-label="Your library" className={list?'alcove-list':'alcove-case'}>
 {shown.slice(current*20,current*20+20).map(({p,m})=><article key={p.id}><button className="alcove-open" title={p.title||'Untitled'} aria-label={(m.trash?'Restore ':'Open ')+(p.title||'Untitled')} onClick={()=>m.trash?settings(p):open(p)}><Jacket book={p}/>{list&&<span><strong>{p.title||'Untitled'}</strong><small>{[p.author,m.collection,projectWords(p).toLocaleString()+' words',new Date(p.updatedAt).toLocaleDateString()].filter(Boolean).join(' · ')}</small></span>}</button>
 <button className="alcove-options" aria-label={'Manage '+(p.title||'Untitled')} onClick={()=>settings(p)}><MoreHorizontal size={19}/></button></article>)}
 </section>}
 {pages>1&&<nav aria-label="Library pages" className="page-turn"><button disabled={!current} onClick={()=>flip(current-1)}>Previous</button><span>{current*20+1}–{Math.min(shown.length,(current+1)*20)} of {shown.length}</span><button disabled={current===pages-1} onClick={()=>flip(current+1)}>Next</button></nav>}
 <footer className="library-end"><Link href="/">BookSane © {new Date().getFullYear()}</Link><Link href="/privacy">Privacy</Link></footer></>}
 <dialog ref={dialog} onClose={()=>manage(null)}>{active&&<>
 <button className="close" aria-label="Close" onClick={()=>dialog.current?.close()}><X size={18}/></button><h2>{active.title||'Untitled'}</h2>
 {notice&&<p role="alert">{notice}</p>}
 {!meta.trash&&<><form onSubmit={e=>{e.preventDefault();change({collection:collection.trim()},'Collection saved.')}}><label htmlFor="group"><Folder size={16}/>Collection</label><input id="group" list="groups" placeholder="Choose or name a collection" maxLength={70} value={collection} onChange={e=>setCollection(e.target.value)}/><datalist id="groups">{groups.map(g=><option key={g} value={g}/>)}</datalist><button className="ink">Save</button></form>
 <button onClick={()=>change({finished:!meta.finished},meta.finished?'Moved to drafts.':'Marked as finished.')}><Check size={17}/>{meta.finished?'Move to drafts':'Mark as finished'}</button></>}
 {!meta.trash&&<><button onClick={()=>change({archived:!meta.archived},meta.archived?'Returned to library.':'Moved to Archive.')}><Archive size={17}/>{meta.archived?'Return to library':'Archive book'}</button>
 <Link className="sync-book" href={'/room?book='+encodeURIComponent(active.id)}><Cloud size={17}/>Sync an encrypted copy</Link></>}
 <button onClick={()=>backup(active)}><Download size={17}/>Download backup</button>
 <button onClick={()=>change({trash:!meta.trash},meta.trash?'Book restored.':'Moved to Trash. You can restore it there.')}>{meta.trash?<><Undo2 size={17}/>Restore book</>:<><Trash2 size={17}/>Move to Trash</>}</button>
 </>}</dialog>
 </main>
}
