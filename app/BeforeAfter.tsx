'use client';
import {useEffect,useRef} from 'react';

const ease = (t:number) => t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;

/** One real manuscript: left of the line as it was imported, right of the line as BookSane laid it out. */
export default function BeforeAfter(){
 const frame = useRef<HTMLDivElement>(null), line = useRef<HTMLInputElement>(null);
 const put = (x:number) => { frame.current!.style.setProperty('--x',x.toFixed(2)+'%'); };
 useEffect(() => {
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const el = frame.current!, input = line.current!; let run = 0, start = 0, touched = false;
  const step = (now:number) => {
   if(touched)return; start ||= now; const t = (now-start)/1000, x = t<1.9 ? 100-100*ease(Math.max(0,t-.2)/1.7) : 50*ease(Math.min(1,Math.max(0,t-2.5)/1.1));
   put(x); input.value = String(x); if(t<3.6)run = requestAnimationFrame(step);
  };
  const stop = () => { touched = true; cancelAnimationFrame(run); };
  const seen = new IntersectionObserver(([e]) => { if(e.isIntersecting){ seen.disconnect(); if(!touched)run = requestAnimationFrame(step); } },{threshold:.45});
  seen.observe(el); input.addEventListener('pointerdown',stop); input.addEventListener('keydown',stop);
  return () => { seen.disconnect(); cancelAnimationFrame(run); input.removeEventListener('pointerdown',stop); input.removeEventListener('keydown',stop); };
 },[]);
 return <section className="ba" aria-labelledby="features">
 <h2 id="features">Turn your Word manuscript into a book</h2>
 <p>BookSane fixed 23 formatting problems in this sample manuscript: quotes, dashes, extra spaces and chapter titles.</p>
 <div ref={frame} className="ba-frame">
 <img src="/site/home/after.webp" width="1600" height="1200" loading="lazy" alt="Two finished book pages with chapter headings, drop caps and page numbers"/>
 <img className="ba-before" src="/site/home/before.webp" width="1600" height="1200" loading="lazy" alt="The same two chapters as a plain, unformatted manuscript"/>
 <i className="ba-line"/>
 <input ref={line} type="range" min="0" max="100" step="any" defaultValue="50" aria-label="Slide between the draft and the finished pages" onInput={e => put(+e.currentTarget.value)}/>
 </div></section>;
}
