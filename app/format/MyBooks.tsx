'use client';
import type {StudioProject} from '@/lib/studio/model';
import './my-books.css';

const CLOTH = ['#125145','#7a2420','#223f6b','#8a5a1e','#5b2f56','#2c4a4f','#9a4326','#30343b'];
const cloth = (id:string) => { let n = 0; for(const c of id)n = (n*31+c.charCodeAt(0))>>>0; return CLOTH[n%CLOTH.length]; };
function edited(time:number){
 const day = (t:number) => new Date(t).setHours(0,0,0,0), days = Math.round((day(Date.now())-day(time))/86400000);
 return days<=0?'Edited today':days===1?'Edited yesterday':days<7?`Edited ${days} days ago`:'Edited '+new Date(time).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});
}

/** The visitor's own books beside the big one. Each opens with a single click. */
export default function MyBooks({books,open}:{books:StudioProject[];open:(book:StudioProject) => void}){
 return <nav className="mb" aria-label="My books"><ul>{books.map(b => { const title = b.title.trim()||'Untitled'; return <li key={b.id}>
  <a href={'/format?book='+encodeURIComponent(b.id)} onClick={e => { if(e.metaKey||e.ctrlKey||e.shiftKey)return; e.preventDefault(); open(b); }}>
  <span className="mb-cover" aria-hidden="true" style={{'--cloth':cloth(b.id)} as React.CSSProperties}>{b.cover?.thumb?<img src={b.cover.thumb} alt="" loading="lazy" decoding="async"/>:<span>{title}</span>}</span>
  <span className="mb-words"><strong>{title}</strong><small>{edited(b.updatedAt)}</small></span></a></li>; })}</ul></nav>;
}
