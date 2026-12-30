'use client';
import {useState,type CSSProperties} from 'react';
import {ArrowRight,RotateCw} from 'lucide-react';
import Link from 'next/link';

const themes=[['Forest','#103f38','#89b2a1','#f5d399'],['Dusk','#71332c','#de9980','#ffdfa0'],['Midnight','#14294b','#748bb6','#eee2bd']];
const text='The first light reached the lake before it reached the house. From the far shore, a single window shone like a coin held up to the sun.\n\nClara stood at the water’s edge, turning the old brass key between her fingers. She had promised herself she would never come back.';
function Landscape(){
 const noise=(i:number)=>Number(Math.abs(Math.sin(i*234.71)).toFixed(5));
 return <svg className="landscape" viewBox="0 0 300 420" aria-hidden="true">
 <defs><linearGradient id="mist" x2="0" y2="1"><stop stopColor="var(--cover)"/><stop offset="1" stopColor="var(--haze)"/></linearGradient>
 <g id="fir"><path d="M0 0L-3 15L-1 14L-6 25L-2 23L-9 37L-4 35L-11 48L-1 45V54H1V45L11 48L4 35L9 37L4 35L2 23L6 25L1 14L3 15Z" fill="currentColor"/></g></defs>
 <rect width="300" height="420" fill="var(--cover)"/>
 <rect y="119" width="300" height="208" fill="url(#mist)"/>
 {Array.from({length:69},(_,i)=><circle key={i} cx={15+270*noise(i)} cy={14+185*noise(i+90)} r={.25+i%4*.14} fill="var(--foil)" opacity=".6"/>)}
 <circle cx="151" cy="210" r="37" fill="var(--foil)"/>
 {Array.from({length:5},(_,i)=><circle key={i} cx="151" cy="210" r={41+i*4} fill="none" stroke="var(--foil)" strokeWidth=".45" opacity=".6"/>)}
 {[0,1,2,3].map(i=><path key={i} d={'M0 310 '+Array.from({length:151},(_,x)=>'L'+x*2+' '+(217+i*17+13*Math.sin(x/12+i*2)+7*Math.cos(x/6+i)+noise(x*i+2)*5).toFixed(2)).join(' ')+' V310Z'} fill="var(--cover)" opacity={.35+i*.21}/>)}
 <path d="M0 278H300V362H0Z" fill="url(#mist)" transform="rotate(180 150 320)"/>
 {Array.from({length:75},(_,i)=><path key={i} d={'M'+(120+60*noise(i))+' '+(278+i)+'h'+(2+21*noise(i+15))} stroke="var(--foil)" opacity={.16+noise(i)*.6} strokeWidth=".8"/>)}
 {[0,1].map(side=><g key={side} transform={side?'translate(300 0) scale(-1 1)':''}>
 <path d="M0 265L125 286L53 290L123 315L0 345Z" fill="var(--cover)"/>
 {Array.from({length:56},(_,i)=><use href="#fir" key={i} transform={'translate('+i*2+' '+(284-i*.03)+') scale('+(1-i/61)*(.45+noise(i+side)*1.5)+') translate(0 -51)'} color="var(--cover)"/>)}
 {Array.from({length:24},(_,i)=><use href="#fir" key={i} transform={'translate('+i*5+' 368) scale('+(1-i/25)*(1.2+noise(i+side)*1.8)+') translate(0 -50)'} color="#071e20"/>)}
 </g>)}
 <path d="M0 334Q150 380 300 334V420H0Z" fill="var(--cover)"/>
 <rect x="14" y="12" width="274" height="395" fill="none" stroke="var(--foil)" strokeWidth=".75"/>
 </svg>
}
export function Exhibit(){
 const [choice,pick]=useState(0),[turned,turn]=useState(false);
 const [,cover,haze,foil]=themes[choice];
 return <div className="exhibit" style={{'--cover':cover,'--haze':haze,'--foil':foil} as CSSProperties}>
 <div className="objects"><button className={'volume'+(turned?' reverse':'')} onClick={()=>turn(!turned)} aria-label="Turn the hardcover over" aria-pressed={turned}>
 <span className="jacket"><Landscape/><span className="novel">A NOVEL</span><strong>The Still<br/>Water</strong><span className="author">ELEANOR VALE</span></span>
 <span className="backboard"><span>❦</span>There are places we leave.<br/>And places that never leave us.<span>ELEANOR VALE</span></span>
 <span className="foreedge"/></button>
 <div className="reader"><div><small>CHAPTER ONE</small><h3>The Return</h3><span>✧</span>{text.split('\n\n').map(s=><p key={s}>{s}</p>)}</div></div></div>
 <div className="swatches">{themes.map(([name,color],i)=><button key={name} onClick={()=>pick(i)} aria-label={name+' cover'} title={name} style={{background:color}} aria-pressed={choice===i}/>)}<button onClick={()=>turn(!turned)}><RotateCw size={15}/>Rotate book</button></div></div>
}
export function Sample(){
 const [draft,set]=useState(text),[style,apply]=useState(0);
 return <div className="sample"><div><label htmlFor="draft">Your manuscript</label><p>Edit the sample or paste a paragraph. Watch the page change as you write.</p>
 <textarea id="draft" maxLength={700} value={draft} onChange={e=>set(e.target.value)}/>
 <div className="options">{['Classic','Modern','Romance'].map((name,i)=><button key={name} aria-pressed={i===style} onClick={()=>apply(i)}>{name}</button>)}</div>
 <Link href="/compare">Import my manuscript <ArrowRight size={16}/></Link></div>
 <div className="paperDesk"><article className={'leaf type'+style} key={style}><small>CHAPTER ONE</small><h3>The Return</h3>{draft.split(/\n+/).map((s,i)=><p key={i}>{s}</p>)}</article></div></div>
}
