'use client';
import {useEffect,useRef,useState} from 'react';
import {Play} from 'lucide-react';

const STEPS = [['import','Import your Word file'],['chapters','Look through your chapters'],['style','Choose a book style'],['preview','Preview paperback and Kindle'],['pages','Add copyright and author pages'],['cover','Make your book cover'],['export','Download your PDF and EPUB']];

/** The whole tutorial in half a minute. It loads only when someone presses play. */
export function Film(){
 const film = useRef<HTMLVideoElement>(null), [on,setOn] = useState(false);
 return <div className="tu-film"><video ref={film} controls={on} muted playsInline preload="none" onPlay={() => setOn(true)} poster="/site/tutorial/poster.webp" width={1280} height={800} aria-label="The whole tutorial in half a minute, without sound"><source src="/site/tutorial/tutorial.mp4" type="video/mp4"/></video>
 {!on&&<button onClick={() => { setOn(true); film.current?.focus(); void film.current?.play().catch(() => {}); }}><Play size={18} fill="currentColor"/>Watch the tutorial</button>}</div>;
}

/** The list of steps. The one being read is marked. */
export function Steps(){
 const [on,setOn] = useState('');
 useEffect(() => {
  const parts = STEPS.map(([id]) => document.getElementById(id)).filter(e => !!e);
  const look = () => { const end = innerHeight+scrollY>=document.documentElement.scrollHeight-4; setOn((end?parts.at(-1):parts.filter(e => e.getBoundingClientRect().top<innerHeight*.4).at(-1))?.id||''); };
  look(); addEventListener('scroll',look,{passive:true}); addEventListener('resize',look);
  return () => { removeEventListener('scroll',look); removeEventListener('resize',look); };
 },[]);
 return <nav className="tu-nav" aria-label="Tutorial steps"><ol>{STEPS.map(([id,name]) => <li key={id}><a href={'#'+id} aria-current={on===id?'step':undefined}>{name}</a></li>)}</ol></nav>;
}

const STYLES = ['Literary','Romance','Thriller','Fantasy','Memoir','Modern'];
const file = (name:string) => `/site/tutorial/style-${name.toLowerCase()}.webp`;

/** The same page in six styles, as the real format page draws them. */
export function StylePicker(){
 const [style,setStyle] = useState('Fantasy'), [ready,setReady] = useState(['Fantasy']);
 const load = (name:string) => setReady(r => r.includes(name)?r:[...r,name]);
 return <div className="tu-style">
  <div className="tu-pages">{ready.map(name => <img key={name} src={file(name)} width={1080} height={810} loading="lazy" alt={name===style?`Chapter one of The Crossing in the ${name} style`:''} aria-hidden={name!==style} className={name===style?'is-on':''}/>)}</div>
  <div className="tu-names" role="group" aria-label="Book styles" onPointerEnter={() => STYLES.forEach(load)}>{STYLES.map(name => <button key={name} aria-pressed={name===style} onFocus={() => load(name)} onClick={() => { load(name); setStyle(name); }}>{name}</button>)}</div>
 </div>;
}
