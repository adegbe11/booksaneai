'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {useTypedTitle} from '@/lib/studio/typed-title';
import type {Look} from '@/lib/studio/looks';

/** The visitor's own title on a real BookSane page, once in each style. */
export default function Looks({looks,fonts,total}:{looks:Look[];fonts:string;total:number}){
 const typed = useTypedTitle().trim(), root = useRef<HTMLElement>(null), [near,setNear] = useState(false);
 // The ten style fonts wait until the visitor comes close, so they never slow the first screen.
 useEffect(() => { const o = new IntersectionObserver(([e]) => { if(e.isIntersecting){ setNear(true); o.disconnect(); } },{rootMargin:'900px 0px'}); const go = () => o.observe(root.current!); if(document.readyState==='complete')go(); else addEventListener('load',go,{once:true}); return () => { removeEventListener('load',go); o.disconnect(); }; },[]);
 return <section ref={root} className="lk" id="looks" aria-labelledby="looksTitle">
 {near&&<style dangerouslySetInnerHTML={{__html:fonts}}/>}
 <h2 id="looksTitle">{total} free book formatting templates</h2>
 <div className="lk-row">{looks.map(l => <Link key={l.id} href={'/format?style='+l.id} className="lk-page" aria-label={`See the ${l.name} book template`}>
 <span className="lk-paper" aria-hidden="true" data-nosnippet=""><span className={'lk-sheet chapter look-'+l.id}>
 <span className="section-head"><span className="section-label">{l.label}</span><b>{typed||'The Crossing'}</b></span>
 <span dangerouslySetInnerHTML={{__html:l.text.replace(/<p/g,'<span class="p"').replace(/<\/p>/g,'</span>')}}/></span></span>
 <span className="lk-name">{l.name}</span></Link>)}</div>
 <Link className="start" href="/compare">Compare book templates <ArrowRight size={18}/></Link>
 </section>;
}
