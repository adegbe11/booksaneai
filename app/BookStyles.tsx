'use client';
import {useEffect,useRef,useState} from 'react';
import {Pause,Play,ArrowRight} from 'lucide-react';
import Link from 'next/link';

const styles=['Literary','Romance','Thriller','Memoir'];
export default function BookStyles(){
 const section=useRef<HTMLElement>(null);
 const [active,setActive]=useState(0);
 const [playing,setPlaying]=useState(false);
 const [visible,setVisible]=useState(false);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>setPlaying(!media.matches);
  sync();
  media.addEventListener('change',sync);
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.2});
  observer.observe(section.current!);
  return ()=>{observer.disconnect();media.removeEventListener('change',sync)};
 },[]);
 useEffect(()=>{
  if(!playing||!visible)return;
  const timer=setInterval(()=>setActive(i=>(i+1)%styles.length),4500);
  return ()=>clearInterval(timer);
 },[playing,visible]);
 const pages=styles.map((style,i)=><img key={style} loading="lazy" src={'/site/theme-'+style.toLowerCase()+'.webp'} alt="" className={i===active?'shown':''}/>);
 return <section ref={section} className="styleDemo" id="looks">
 <div className="binding">
 <div className="styleIntro">
 <div><h2>Compare book layouts</h2>
 <p>See how the same chapter looks in four styles. Compare fonts and headings, or see how a large first letter (a drop cap) changes the opening paragraph.</p>
 <Link href="/compare">Compare styles <ArrowRight size={16}/></Link></div>
 <div className="styleOptions" role="group" aria-label="Chapter styles">
 {styles.map((style,i)=><button key={style} aria-pressed={i===active} onClick={()=>{setActive(i);setPlaying(false)}}>{style}</button>)}
 <button aria-label={playing?'Pause style changes':'Play style changes'} onClick={()=>setPlaying(!playing)}>{playing?<Pause size={16}/>:<Play size={16}/>}</button>
 </div></div>
 <div className="styleScene" role="img" aria-label={styles[active]+' chapter design on a tablet and in a paperback'}>
 <div className="styleSpread">
 <svg viewBox="0 0 400 600" aria-hidden="true" style={{color:['#38685e','#ac696b','#314156','#99764d'][active]}}>
 <rect width="400" height="600" fill="currentColor" opacity=".08"/>
 <circle cx="200" cy="189" r="63" fill="currentColor" opacity=".36"/>
 <path fill="currentColor" opacity=".22" d="M0 173L60 201 95 192 172 236 241 212 285 219 400 150V600H0Z"/>
 <path fill="currentColor" opacity=".38" d="M0 221Q130 204 253 296L400 223V600H0Z"/>
 <path fill="currentColor" opacity=".63" d="M0 274Q154 357 400 215V600H0Z"/>
 {Array.from({length:52},(_,i)=><path key={i} fill="currentColor" transform={'translate('+i*8+' '+(305+48*Math.sin(i/13))+') scale('+(0.4+Math.sin(i*42)**2)+')'} d="M0 -63L-10 -30H-6L-16 -5H-11L-21 17H21L11 -5H16L6 -30H10Z"/>)}
 <path fill="currentColor" d="M0 305Q205 409 400 273V600H0Z"/>
 </svg>
 <div>{pages}</div></div>
 <div className="stylePad">{pages}</div>
 </div></div></section>
}
