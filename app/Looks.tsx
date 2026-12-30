'use client';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {useTypedTitle} from '@/lib/studio/typed-title';
import type {Look} from '@/lib/studio/looks';

/** The visitor's own title on a real BookSane page, once in each style. */
export default function Looks({looks,total}:{looks:Look[];total:number}){
 const typed = useTypedTitle().trim();
 return <section className="lk" id="looks" aria-labelledby="looksTitle">
 <h2 id="looksTitle">{total} free book formatting templates</h2>
 <div className="lk-row">{looks.map(l => <Link key={l.id} href={'/compare?style='+l.id} className="lk-page" aria-label={`See the ${l.name} book template`}>
 <span className="lk-paper" aria-hidden="true" data-nosnippet=""><span className={'lk-sheet chapter look-'+l.id}>
 <span className="section-head"><span className="section-label">{l.label}</span><b>{typed||'The Crossing'}</b></span>
 <span dangerouslySetInnerHTML={{__html:l.text.replace(/<p/g,'<span class="p"').replace(/<\/p>/g,'</span>')}}/></span></span>
 <span className="lk-name">{l.name}</span></Link>)}</div>
 <Link className="start" href="/compare">Compare book templates <ArrowRight size={18}/></Link>
 </section>;
}
