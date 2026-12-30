'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {useTypedTitle} from '@/lib/studio/typed-title';
import ClothBook from './ClothBook';
import './finale.css';

const SHEETS = 16, STAGGER = .1, FLIGHT = 1.2, SHUT = 2.55, SWING = .95;
const DONE = ['literary','romance','thriller','memoir','fantasy'];
const clamp = (v:number) => Math.max(0,Math.min(1,v));
const ease = (t:number) => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
const some = (i:number,k:number) => { const v = Math.sin(i*127.1+k*311.7)*43758.5453; return v-Math.floor(v); };

/** The last word on the home page: loose draft pages fly in, turn into finished pages and close into a book that takes the visitor's own title. */
export default function Finale(){
 const root = useRef<HTMLElement>(null), book = useRef<HTMLDivElement>(null);
 const title = useTypedTitle().trim(),[near,setNear] = useState(false);

 useEffect(() => {
  const el = root.current!, b = book.current!;
  const close = new IntersectionObserver(([e]) => { if(e.isIntersecting){ setNear(true); close.disconnect(); } },{rootMargin:'1400px 0px'}); close.observe(el);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return () => close.disconnect();

  const sheets = [...b.querySelectorAll<HTMLElement>('.fin-sheet')];
  let W = 0,H = 0,count = SHEETS,frame = 0,began = -1;
  const aim = {x:0,y:0},tilt = {x:0,y:0};
  const size = () => { W = el.clientWidth; H = el.clientHeight; count = W<700 ? 11 : SHEETS; };

  const pose = (now:number,t:number) => {
   const w = b.offsetWidth, small = W<700, open = 1-ease(clamp((t-SHUT)/SWING)), fill = t<0 ? .04 : clamp((t-FLIGHT*.8)/(count*STAGGER+.1))*.92+.04;
   tilt.x += (aim.x-tilt.x)*.07; tilt.y += (aim.y-tilt.y)*.07;
   b.style.setProperty('--open',open.toFixed(4)); b.style.setProperty('--fill',fill.toFixed(3));
   b.style.setProperty('--rx',(10*open+4-tilt.y*9+Math.sin(now*.9)*1.2).toFixed(2)+'deg'); b.style.setProperty('--ry',(-16*(1-open)+tilt.x*16+Math.sin(now*.6)*1.6).toFixed(2)+'deg');
   b.style.setProperty('--gleam',(50+tilt.x*70).toFixed(1)+'%');
   const shut = open<.02; b.classList.toggle('is-open',!shut);
   sheets.forEach((s,i) => {
    const p = clamp((t-i*STAGGER)/FLIGHT); if(i>=count||shut||(p===1&&t-i*STAGGER-FLIGHT>.25&&i<count-1)){ s.style.visibility = 'hidden'; return; }
    const e = ease(p), side = i%2 ? 1 : -1, a = some(i,1), c = some(i,2), d = some(i,3), out = 1-e;
    let x = side*W*(small ? .2+.36*a : .27+.24*a), y = small ? H*(.02+.36*c) : H*(-.02+.5*c);
    x += Math.sin(now*.5+i)*14; y += Math.cos(now*.6+i*1.7)*16;
    const lift = Math.sin(Math.PI*e)*w*(.3+.4*d), turn = 180*(d>.6?3:1)*(i%3?1:-1);
    const spin = (c-.5)*60*out+turn*e+Math.sin(now*.7+i)*7*out, done = Math.cos(spin*Math.PI/180)<0, faces = s.children as HTMLCollectionOf<HTMLElement>;
    s.style.visibility = 'visible'; if(faces[1]){ faces[0].style.display = done?'none':''; faces[1].style.display = done?'':'none'; }
    s.style.transform = `translate3d(${(x*out-side*0.3*lift).toFixed(1)}px,${(y*out+lift*(small?.12:.26)).toFixed(1)}px,${((side<0 ? w*(.5+.5*d) : -200+420*d)*out+lift+i*w*.05*Math.sin(Math.PI*e)).toFixed(1)}px) translateZ(calc(var(--t)*${(fill-.5).toFixed(3)} + ${(1+i*.12).toFixed(2)}px)) rotateX(${((a-.5)*70*out).toFixed(1)}deg) rotateY(${spin.toFixed(1)}deg) rotateZ(${((d-.5)*80*out).toFixed(1)}deg) scale(${(.62+.36*e).toFixed(3)})`;
   });
  };
  const loop = (ms:number) => {
   const now = ms/1000;
   const t = began<0 ? -1 : now-began;
   pose(now,t); frame = requestAnimationFrame(loop);
  };
  const begin = () => { if(began<0){ began = performance.now()/1000; } };
  const seen = new IntersectionObserver(([e]) => {
   if(e.isIntersecting&&!frame)frame = requestAnimationFrame(loop);
   if(!e.isIntersecting){ cancelAnimationFrame(frame); frame = 0; if(!el.contains(document.activeElement)){ began = -1; pose(0,-1); } }
   if(e.intersectionRatio>=.4||e.intersectionRect.height>innerHeight*.55)begin();
  },{threshold:[0,.2,.4,.6]});
  const point = (e:PointerEvent) => { if(e.pointerType!=='mouse')return; const r = el.getBoundingClientRect(); aim.x = (e.clientX-r.left)/r.width*2-1; aim.y = (e.clientY-r.top)/r.height*2-1; };
  const rest = () => { aim.x = aim.y = 0; };
  size(); pose(0,-1);
  const resize = new ResizeObserver(size); resize.observe(el); seen.observe(el);
  el.addEventListener('pointermove',point); el.addEventListener('pointerleave',rest);
  return () => { cancelAnimationFrame(frame); frame = 0; close.disconnect(); seen.disconnect(); resize.disconnect(); el.removeEventListener('pointermove',point); el.removeEventListener('pointerleave',rest); };
 },[]);

 return <section ref={root} className="fin" id="your-book" aria-labelledby="finaleTitle">
 <h2 id="finaleTitle" className={title.length>24?'is-long':undefined}>Ready to format <em>{title?title.replace(/[?.!]+$/,''):'your book'}?</em></h2>
 <ClothBook book={book}>{Array.from({length:SHEETS},(_,i) => <div key={i} className="fin-sheet" aria-hidden="true">{near&&<><img src={`/site/finale/draft-${i%2+1}.webp`} alt="" decoding="async" draggable={false}/><img src={`/site/finale/${DONE[i%DONE.length]}.webp`} alt="" draggable={false}/></>}</div>)}</ClothBook>
 <Link className="start" href="/compare">Format my book <ArrowRight size={18}/></Link>
 </section>;
}
