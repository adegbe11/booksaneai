'use client';
import {useEffect,useRef,useState,type CSSProperties,type ReactNode,type Ref} from 'react';
import {useRouter} from 'next/navigation';
import {useTypedTitle,writeTypedTitle} from '@/lib/studio/typed-title';

const EXAMPLES = ['Your title','The Still Water','Your title','Nineteen Winters'];
const fit = (text:string) => { const n = text.length, longest = Math.max(0,...text.split(' ').map(w => w.length)); return Math.min(n<=14?.17:n<=26?.142:n<=42?.115:.095,longest>7?1.32/longest:1); };

/** A cloth hardback with a gold title you type straight onto the cover. */
export default function ClothBook({book,examples=false,onEnter,children}:{book:Ref<HTMLDivElement>;examples?:boolean;onEnter?:()=>void;children?:ReactNode}){
 const router = useRouter(), field = useRef<HTMLTextAreaElement>(null);
 const title = useTypedTitle(), waiting = examples&&!title, [example,setHint] = useState(EXAMPLES[0]), hint = waiting?example:EXAMPLES[0];

 // Until someone types, the cover shows what typing does.
 useEffect(() => {
  if(!waiting||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let which = 0,count = EXAMPLES[0].length,back = true,timer = 0;
  const step = () => {
   if(document.activeElement===field.current){ which = 0; count = EXAMPLES[0].length; back = true; setHint(EXAMPLES[0]); timer = window.setTimeout(step,1500); return; }
   count += back?-1:1; if(count<0){ which = (which+1)%EXAMPLES.length; count = 1; back = false; }
   const word = EXAMPLES[which]; setHint(word.slice(0,count));
   const full = !back&&count===word.length; if(full)back = true;
   timer = window.setTimeout(step,full?2600:back?20:85);
  };
  timer = window.setTimeout(step,2600);
  return () => { clearTimeout(timer); setHint(EXAMPLES[0]); };
 },[waiting]);
 useEffect(() => { const f = field.current!; const grow = () => { f.style.height = 'auto'; f.style.height = f.scrollHeight+'px'; }; grow(); const r = new ResizeObserver(grow); r.observe(f.parentElement!); return () => r.disconnect(); },[title]);

 return <div className="fin-scene"><div ref={book} className="fin-book">
 <i className="fin-shade"/><i className="fin-back"/><i className="fin-back is-lip"/><i className="fin-spine"/><i className="fin-ribbon"/><i className="fin-edge is-side"><b/></i><i className="fin-edge is-top"><b/></i><i className="fin-edge is-foot"><b/></i>
 {children}
 <div className="fin-cover"><i className="fin-inside"/><i className="fin-board"/><i className="fin-board is-low"/>
 <label className="fin-front" style={{'--fit':fit(title||EXAMPLES.find(e => e.startsWith(hint))||hint).toFixed(4)} as CSSProperties}>
 <span className="fin-title">{!title&&<span className="fin-hint" aria-hidden="true">{hint}<i/></span>}
 <textarea ref={field} aria-label="Your book title" rows={1} maxLength={60} value={title} spellCheck={false} autoComplete="off" enterKeyHint="go" onChange={e => writeTypedTitle(e.target.value.replace(/\s*\n\s*/g,' '))} onKeyDown={e => { if(e.key==='Enter'&&!e.nativeEvent.isComposing){ e.preventDefault(); if(onEnter)onEnter(); else router.push('/format'); } }}/></span></label></div>
 </div></div>;
}
