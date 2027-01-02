'use client';
import {useState} from 'react';
import Link from 'next/link';
const clean=(s:string)=>s.toLowerCase().replace(/(\d)\s*[x×]\s*(?=\d)/g,'$1 ').replace(/[·,]/g,' ').replace(/\s+/g,' ').trim();
export default function Search({options}:{options:string[][]}){
 const [q,set]=useState('');
 const query=clean(q);
 const matches=query?options.filter(([name])=>clean(name).includes(query)):[];
 return <section style={{marginBottom:24}}>
 <label>Search by style, genre or size
 <input type="search" value={q} onChange={e=>set(e.target.value)} placeholder="Try romance or 6 × 9 200" style={{width:'100%',boxSizing:'border-box',fontSize:17,border:'1px solid #98b3aa',borderRadius:12,padding:15,margin:'8px 0'}}/></label>
 <div role="status">{query&&(matches.length?matches.length+' matches':'No match. Try a genre or a size such as 6 × 9.')}</div>
 {matches.length>0&&<div style={{maxHeight:340,overflowY:'auto'}}>{matches.map(([name,slug])=><Link className="guideRow" prefetch={false} key={slug} href={'/guides/templates/'+slug}>{name}</Link>)}</div>}
 </section>
}
