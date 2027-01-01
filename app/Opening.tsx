'use client';
import {useEffect,useRef} from 'react';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import ClothBook from './ClothBook';
import './finale.css';
import './landing.css';

const LOOSE = ['draft-2','draft-1','literary','thriller'];

/** The first screen: draft pages on one side, finished pages on the other, and a real book waiting for the visitor's title. */
export default function Opening(){
 const root = useRef<HTMLElement>(null), book = useRef<HTMLDivElement>(null);
 useEffect(() => {
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const el = root.current!, b = book.current!, aim = {x:0,y:0}, tilt = {x:0,y:0}; let frame = 0;
  const loop = (ms:number) => {
   const now = ms/1000; tilt.x += (aim.x-tilt.x)*.07; tilt.y += (aim.y-tilt.y)*.07;
   b.style.setProperty('--rx',(4-tilt.y*8+Math.sin(now*.9)).toFixed(2)+'deg'); b.style.setProperty('--ry',(-16+tilt.x*16-Math.sin(now*.6)*2).toFixed(2)+'deg'); b.style.setProperty('--gleam',(50+tilt.x*70+Math.sin(now*.6)*16).toFixed(1)+'%');
   el.style.setProperty('--px',tilt.x.toFixed(3)); el.style.setProperty('--py',tilt.y.toFixed(3));
   frame = requestAnimationFrame(loop);
  };
  const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(frame); frame = e.isIntersecting ? requestAnimationFrame(loop) : 0; }); seen.observe(el);
  const point = (e:PointerEvent) => { if(e.pointerType!=='mouse')return; const r = el.getBoundingClientRect(); aim.x = (e.clientX-r.left)/r.width*2-1; aim.y = (e.clientY-r.top)/r.height*2-1; };
  const rest = () => { aim.x = aim.y = 0; };
  el.addEventListener('pointermove',point); el.addEventListener('pointerleave',rest);
  return () => { cancelAnimationFrame(frame); seen.disconnect(); el.removeEventListener('pointermove',point); el.removeEventListener('pointerleave',rest); };
 },[]);
 return <section ref={root} className="fin op">
 <div className="op-words"><h1>Free book formatting software</h1>
 <p>Format your book online. Bring a Word file, then download a PDF for print and an EPUB ebook.</p></div>
 <div className="op-desk">{LOOSE.map(n => <img key={n} className={'op-sheet is-'+n} src={`/site/finale/${n}.webp`} alt="" fetchPriority="high" draggable={false}/>)}<ClothBook book={book} examples/></div>
 <Link className="start" href="/format">Format my book <ArrowRight size={18}/></Link>
 </section>;
}
