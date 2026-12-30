'use client';
import {useCallback,useEffect,useRef,useState,type CSSProperties,type PointerEvent} from 'react';
import Link from 'next/link';
import {Pause,Play} from 'lucide-react';
import './turntable.css';

type Rgb = [number,number,number];
interface Turn { word:string; go:string; href:string; back:Rgb; ink:string; shape:'tablet'|'phone'|'book'|'stack'; image:string; spine?:string }

/** Everything BookSane does, one turn each. The pictures are real screens and covers made in BookSane. */
const TURNS:Turn[] = [
 {word:'WRITE',go:'Start writing',href:'/editor',back:[216,226,238],ink:'#7f97bd',shape:'tablet',image:'write'},
 {word:'DESIGN',go:'Compare styles',href:'/compare',back:[230,221,205],ink:'#bfa57c',shape:'book',image:'design',spine:'#f1ede3'},
 {word:'COVER',go:'Open the studio',href:'/editor',back:[222,230,219],ink:'#7fa38c',shape:'book',image:'cover',spine:'#1f3d2f'},
 {word:'PRINT',go:'Format a paperback',href:'/compare',back:[240,221,215],ink:'#cc8f87',shape:'stack',image:'print',spine:'#123a5a'},
 {word:'EBOOK',go:'Make an ebook',href:'/compare',back:[226,221,236],ink:'#9a8abb',shape:'tablet',image:'ebook'},
 {word:'SELL',go:'Open the studio',href:'/editor',back:[243,227,205],ink:'#d3a05f',shape:'phone',image:'sell'},
 {word:'SHARE',go:'Create a room',href:'/room',back:[212,230,228],ink:'#74a9a3',shape:'phone',image:'share'},
];
const N = TURNS.length;
const away = (i:number,at:number) => { const d = (((i-at)%N)+N)%N; return d > N/2 ? d-N : d; };
const place = (i:number,at:number) => { const d = away(i,at); return {'--d':d.toFixed(4),visibility:Math.abs(d)<1.75?'visible':'hidden'} as CSSProperties; };
const shade = (at:number) => { const a = Math.floor(at), f = at-a, k = f*f*(3-2*f), p = TURNS[((a%N)+N)%N].back, q = TURNS[(((a+1)%N)+N)%N].back; return `rgb(${p.map((v,i)=>Math.round(v+(q[i]-v)*k)).join(' ')})`; };
const ease = (t:number) => t<.5 ? 8*t*t*t*t : 1-Math.pow(-2*t+2,4)/2;

function Book({image,spine,eager,className=''}:{image:string;spine?:string;eager:boolean;className?:string}){
 return <div className={'tt-book '+className} style={{'--spine':spine} as CSSProperties}>
 <i className="tt-back"/><i className="tt-spine"/><i className="tt-pages"/>
 <img className="tt-front" src={`/site/turn/${image}.webp`} alt="" loading={eager?'eager':'lazy'} draggable={false}/></div>;
}
function Thing({turn,eager}:{turn:Turn;eager:boolean}){
 if(turn.shape==='book')return <Book image={turn.image} spine={turn.spine} eager={eager} className={turn.image==='design'?'is-page':''}/>;
 if(turn.shape==='stack')return <div className="tt-stack"><Book image="print-3" spine="#f2c14e" eager={eager}/><Book image="print-2" spine="#5a1a12" eager={eager}/><Book image={turn.image} spine={turn.spine} eager={eager}/></div>;
 return <div className={'tt-device is-'+turn.shape}>{Array.from({length:9},(_,k)=><i key={k} style={{'--k':k} as CSSProperties}/>)}
 <div className="tt-screen"><img src={`/site/turn/${turn.image}.webp`} alt="" loading={eager?'eager':'lazy'} draggable={false}/></div></div>;
}

export default function Turntable(){
 const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
 const at = useRef(0), dragged = useRef(false), run = useRef(0), drag = useRef<{x:number;from:number;moved:number;last:number;when:number;speed:number}|null>(null);
 const [target,setTarget] = useState(0);
 const [near,setNear] = useState(false),[seen,setSeen] = useState(false),[playing,setPlaying] = useState(false),[held,hold] = useState(false);
 const now = ((target%N)+N)%N;

 const draw = useCallback((to:number) => {
  at.current = to;
  root.current!.style.backgroundColor = shade(to);
  stage.current!.querySelectorAll<HTMLElement>('.tt-turn').forEach((el,i) => { const s = place(i,to) as Record<string,string>; el.style.setProperty('--d',s['--d']); el.style.visibility = s.visibility; });
 },[]);
 const turnTo = useCallback((to:number) => {
  setTarget(to); cancelAnimationFrame(run.current);
  const from = at.current, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(still){ draw(to); return; }
  const time = Math.min(1700,900+350*Math.abs(to-from)); let start = 0;
  const step = (t:number) => { start ||= t; const k = Math.min(1,(t-start)/time); draw(from+(to-from)*ease(k)); if(k<1)run.current = requestAnimationFrame(step); };
  run.current = requestAnimationFrame(step);
 },[draw]);

 useEffect(() => {
  setPlaying(!matchMedia('(prefers-reduced-motion:reduce)').matches);
  const close = new IntersectionObserver(([e]) => { if(e.isIntersecting)setNear(true); },{rootMargin:'1200px 0px'});
  const view = new IntersectionObserver(([e]) => setSeen(e.isIntersecting),{threshold:.35});
  close.observe(root.current!); view.observe(root.current!);
  return () => { close.disconnect(); view.disconnect(); cancelAnimationFrame(run.current); };
 },[]);
 useEffect(() => {
  if(!playing||!seen||held)return;
  const timer = setTimeout(() => { if(!document.hidden)turnTo(target+1); },3400);
  return () => clearTimeout(timer);
 },[playing,seen,held,target,turnTo]);

 const gap = () => stage.current!.querySelector<HTMLElement>('.tt-gap')!.offsetWidth;
 function down(e:PointerEvent){ dragged.current = false; if(e.button)return; cancelAnimationFrame(run.current); drag.current = {x:e.clientX,from:at.current,moved:0,last:e.clientX,when:e.timeStamp,speed:0}; hold(true); }
 function move(e:PointerEvent){
  const g = drag.current;
  if(!g)return;
  g.moved = Math.max(g.moved,Math.abs(e.clientX-g.x));
  if(g.moved>6){ dragged.current = true; if(!stage.current!.hasPointerCapture(e.pointerId))stage.current!.setPointerCapture(e.pointerId); g.speed = (e.clientX-g.last)/Math.max(1,e.timeStamp-g.when); g.last = e.clientX; g.when = e.timeStamp; draw(g.from-(e.clientX-g.x)/gap()); }
 }
 function up(){
  const g = drag.current; if(!g)return; drag.current = null; hold(false);
  if(g.moved>6){ const to = Math.round(at.current-g.speed*.45); turnTo(Math.max(Math.round(g.from)-1,Math.min(Math.round(g.from)+1,to))); return; }
  if(at.current!==target)turnTo(target);
 }
 function cancel(){ if(!drag.current)return; drag.current = null; hold(false); turnTo(Math.round(at.current)); }

 return <section ref={root} className="tt" id="everything" aria-labelledby="everythingTitle" aria-roledescription="carousel" style={{backgroundColor:shade(0)}} onFocus={e => { if(e.target.matches(':focus-visible'))hold(true); }} onBlur={() => hold(false)}>
 <h2 id="everythingTitle">Book writing, formatting and cover design tools</h2>
 <div ref={stage} className="tt-stage" onDragStart={e => e.preventDefault()} onClickCapture={e => { if(dragged.current){ e.preventDefault(); e.stopPropagation(); } }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}>
 <i className="tt-gap"/>
 {TURNS.map((t,i) => <div key={t.word} className="tt-turn" style={place(i,0)}>
 <b className="tt-word" aria-hidden="true" style={{'--ink':t.ink} as CSSProperties}>{t.word}</b>
 <Link href={t.href} aria-label={t.go} tabIndex={i===now?0:-1} draggable={false} className={'tt-spot is-'+t.shape}><div className="tt-spin"><Thing turn={t} eager={near}/></div></Link></div>)}
 </div>
 <div className="tt-foot">
 <div className="tt-dashes">{TURNS.map((t,i) => <button key={t.word} type="button" aria-label={'Show '+t.word.toLowerCase()} aria-current={i===now||undefined} onClick={() => turnTo(target+away(i,target))}><i/></button>)}
 <button type="button" className="tt-pause" aria-label={playing?'Pause':'Play'} onClick={() => setPlaying(!playing)}>{playing?<Pause size={13}/>:<Play size={13}/>}</button></div>
 </div></section>;
}
