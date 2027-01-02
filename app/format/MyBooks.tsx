'use client';
import {bindingColor} from '@/lib/studio/bindings';
import type {StudioProject} from '@/lib/studio/model';
import {useEffect,useState} from 'react';
import {LayoutGrid,List,Search,X} from 'lucide-react';
import './my-books.css';

const CLOTH = ['#125145','#7a2420','#223f6b','#8a5a1e','#5b2f56','#2c4a4f','#9a4326','#30343b'];
const cloth = (id:string) => { let n = 0; for(const c of id)n = (n*31+c.charCodeAt(0))>>>0; return CLOTH[n%CLOTH.length]; };
function edited(time:number){
 const day = (t:number) => new Date(t).setHours(0,0,0,0), days = Math.round((day(Date.now())-day(time))/86400000);
 return days<=0?'Edited today':days===1?'Edited yesterday':days<7?`Edited ${days} days ago`:'Edited '+new Date(time).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
}

/** The visitor's own books beside the big one. Each opens with a single click. */
export default function MyBooks({books,open}:{books:StudioProject[];open:(book:StudioProject) => void}){
 const [list,setList]=useState(false),[query,setQuery]=useState('');
 const key='booksane:recent-view';
 useEffect(()=>{try{setList(localStorage.getItem(key)==='list')}catch{}},[]);
 function choose(next:boolean){
  setList(next);
  try{localStorage.setItem(key,next?'list':'shelf')}catch{}
 }
 const term=query.trim().toLocaleLowerCase();
 const matches=books.filter(b=>[b.title.trim()||'Untitled',b.author,b.importReport?.filename].some(v=>v?.toLocaleLowerCase().includes(term)));
 return <nav className="mb" aria-label="My books" data-view={list?'list':'shelf'}>
  <div className="mb-head"><h2>Recent books</h2>
   <div role="group" aria-label="Book view">
    <button title="Shelf view" aria-label="Shelf view" aria-pressed={!list} onClick={()=>choose(false)}><LayoutGrid size={17}/></button>
    <button title="List view" aria-label="List view" aria-pressed={list} onClick={()=>choose(true)}><List size={19}/></button>
   </div>
  </div>
  <div className="mb-find"><Search size={17}/><input aria-label="Search recent books" placeholder="Search title or author" value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Escape')setQuery('');if(e.key==='Enter'&&matches.length===1)open(matches[0])}}/>
   {query&&<button aria-label="Clear search" onClick={()=>setQuery('')}><X size={16}/></button>}
  </div>
  {!matches.length&&<p role="status">No books found. Try another title or author.</p>}
  <ul key={term}>{matches.map(b => { const title = b.title.trim()||'Untitled', image=b.cover?.thumb||b.cover?.image; return <li key={b.id}>
  <a title={title} aria-label={list?undefined:title} href={'/format?book='+encodeURIComponent(b.id)} onClick={e => { if(e.metaKey||e.ctrlKey||e.shiftKey)return; e.preventDefault(); open(b); }}>
  <span className="mb-cover" data-binding={b.binding} aria-hidden="true" style={{'--cloth':bindingColor(b.binding)??cloth(b.id)} as React.CSSProperties}>{image?<img src={image} alt="" loading="lazy" decoding="async"/>:<span><b>{title}</b></span>}</span>
  {list&&<span className="mb-words"><strong>{title}</strong>{b.author&&<span>{b.author}</span>}<small>{edited(b.updatedAt)}</small></span>}</a></li>; })}</ul>
  </nav>;
}
