import {useState} from 'react';
import {CheckCircle2,Circle,Download} from 'lucide-react';
import {studioChecks,documentText,projectWords,type StudioProject} from '@/lib/studio/model';
import {royalty} from '@/lib/studio/publish';
import {checkDescription,checkKeyword,keywordDuplicates,descriptionText} from '@/lib/studio/listing';
import './publish.css';

import {destinations,instructions,buildPackage,type Edition} from '@/lib/studio/destinations';
export function Destinations({project,cover,index,set,formats,pick,next,final,prices}:{project:StudioProject;cover:()=>void;index:number|null;set:(i:number|null)=>void;formats:Edition[];pick:(f:Edition[])=>void;next:()=>void;final:boolean;prices:string}){
 const [busy,progress]=useState('');
 const [notes,report]=useState<string[]>([]);
 const [error,warn]=useState('');
 const d=index===null?null:destinations[index];
 function clear(){report([]);warn('')}
 if(!d)return <article className="pub-sheet hub-home">
  <h2>Choose a store</h2>

  <div className="hub-grid">{destinations.map((s,i)=><button key={s.tag} onClick={()=>{set(i);pick(['Ebook']);clear()}}>
    <img src={`/publishers/${s.tag}.png`} width={40} height={40} alt="" /><strong>{s.name}</strong><small>{s.target==='amazon'?'Kindle and print':s.print?'Ebook and print':'Ebook'}</small>
  </button>)}</div>

 </article>;
 const available:Edition[]=d.print?['Ebook','Paperback','Hardcover']:['Ebook'];
 const print=formats.some(f=>f!=='Ebook');
 async function download(){
   if(!d||busy)return;
   clear();
   try{
    const pack=await buildPackage(project,d,formats,progress,prices);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(pack.blob);
    link.download=(project.title.replace(/[^a-zA-Z0-9]+/g,'-').slice(0,55)||'book')+'-'+d.tag+'.zip';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);report(pack.notes);
   }catch(e){warn(e instanceof Error?e.message:'Could not prepare your files.')}
   finally{progress('')}
 }
 return <article className="pub-sheet hub-detail">
  <button disabled={!!busy} onClick={()=>{set(null);clear()}}>← Stores</button>
  <h2 className="publisher-heading"><img src={`/publishers/${d.tag}.png`} width={36} height={36} alt="" />{d.name}</h2>
  {!final&&d.print&&<div className="pub-options">{available.map(f=><button key={f} disabled={!!busy} aria-pressed={formats.includes(f)} onClick={()=>{clear();pick(formats.includes(f)?formats.length===1?formats:formats.filter(v=>v!==f):[...formats,f])}}>{formats.includes(f)?'✓ ':''}{f==='Ebook'&&d.target==='amazon'?'Kindle ebook':f}</button>)}</div>}
  {!final&&!d.print&&<p>Ebook</p>}
  {!final?<div className="pub-options"><button className="pub-main" onClick={next}>Continue →</button></div>:<>
    <p>{formats.join(" · ")}</p>
    {!project.cover&&<p>Cover missing. <button onClick={cover} disabled={!!busy}>Create a cover →</button></p>}
    {print&&(d.target!=='amazon'||formats.includes('Hardcover'))&&<p>Use the publisher’s template to finish {d.target==='amazon'?'your hardcover':'each print cover'}. {d.template&&<a href={d.template} target="_blank" rel="noreferrer">Get template ↗</a>}</p>}
  <div className="pub-options">
   <button className="pub-main" disabled={!!busy||!formats.length} onClick={download}><Download size={16}/>{busy||'Download ZIP'}</button>
   <a href={d.url} target="_blank" rel="noopener noreferrer">Sign in to {d.name} ↗</a>
  </div>
  {error&&<p role="alert">{error}</p>}
  {!!notes.length&&<div role="status"><strong>Unzip the download before uploading.</strong>{notes.map(n=><p key={n}>{n}</p>)}</div>}
<details><summary>Included files</summary>
  <div className="hub-list">
    <p>Listing details, keyword ideas and a step-by-step guide</p>
    {formats.includes('Ebook')&&<p>EPUB{project.cover?' and JPEG front cover':''}</p>}
    {print&&<p>Interior PDF · {project.design.trim} · No bleed</p>}
    {d.target==='amazon'&&formats.includes('Paperback')&&project.cover&&<p>Paperback cover PDF · Black ink on {project.publishing?.paper||'white'} paper</p>}
</div></details>
  <details><summary>How to upload</summary><ol>{instructions(d,formats).map(s=><li key={s}>{s}</li>)}</ol></details>

 </>} </article>
}

export function Pricing({edition,amount}:{edition:Edition;amount:string}){
 const print=edition!=='Ebook';
 const [values,set]=useState(['','','','']);
 const field=(i:number,label:string)=><label>{label}<input type="number" step="0.01" min="0" placeholder="Enter amount" value={values[i]} onChange={e=>set(values.map((v,k)=>i===k?e.target.value:v))}/></label>;
 const i=print?2:0;
 const results=royalty(Number(amount),Number(values[i+1]||NaN),print);
 return <article className="pub-sheet"><h2>{edition} earnings</h2><p>Amazon.com · US dollars · Estimate per sale</p>
 <div className="pub-fields">{field(i+1,print?'KDP printing cost ($)':'Converted file size (MB)')}</div>
 {print&&<a href="https://kdp.amazon.com/en_US/help/topic/GSQF43YAMUPFTMSP" target="_blank" rel="noreferrer">Find your printing cost at KDP ↗</a>}
 <div aria-live="polite">{results.map(r=><div key={r.rate} className="pub-money"><span>{r.rate}% royalty option<small>{print?'Printing':'Delivery'} cost · ${r.deduction.toFixed(2)}</small></span><b>{r.value<=0?'Raise price':'$'+r.value.toFixed(2)}</b></div>)}
 {!results.length&&<p>Enter a valid price and {print?'printing cost':'file size within KDP’s pricing rules'}.</p>}</div>
 <p>{print?'Standard Amazon.com paperback sales only. The rate changes at $9.99.':'The 70% option assumes an eligible sale and deducts $0.15 per MB before applying the rate. Check the converted size in KDP.'} Estimates exclude taxes, price matching and promotions. These examples do not set your store price.</p>
 <a href={'https://kdp.amazon.com/en_US/help/topic/'+(print?'G201834330':'G200634500')} target="_blank" rel="noreferrer">Review KDP royalty rules ↗</a></article>
}
export function Readiness({p,proof,go}:{p:StudioProject;proof:()=>void;go:(mode:'write'|'cover'|'store')=>void}){
 const list=p.listing,keys=list?.keywords||[];
 const checks=[
  ['Title and author',!!p.author.trim()&&!!p.title.trim()&&p.title!=='Untitled book','write'],
  [projectWords(p)<1000?'Short draft · '+projectWords(p)+' words — review length':'Chapters contain text',projectWords(p)>=1000&&p.sections.some(s=>s.kind==='chapter')&&p.sections.filter(s=>s.kind==='chapter').every(s=>documentText(s.document).trim()),'write'],
  ['Cover preview',!!(p.cover?.thumb||p.cover?.image),'cover'],
  ['Book description',!!descriptionText(list?.description)&&checkDescription(list?.description).every(c=>c.ok),'store'],
  ['Search keywords',keys.some(k=>k.trim())&&!keywordDuplicates(keys).length&&keys.every(k=>!k.trim()||!checkKeyword(k,p)),'store'],
  ['Category shortlist',!!list?.categories?.length,'store']
 ] as const;
 const findings=studioChecks(p);
 return <article className="pub-sheet"><h2>Before you publish</h2><p>{checks.filter(c=>c[1]).length} of {checks.length} checks passed.</p>
 {checks.map(([name,ok,mode])=><button key={name} className="pub-row" onClick={()=>go(mode)}>{ok?<CheckCircle2 size={18}/>:<Circle size={18}/>} {name}<small>{ok?'':'Review →'}</small></button>)}
 {findings.length>0&&<ul>{Array.from(new Set(findings.map(item=>item.message))).map(message=><li key={message}>{message}</li>)}</ul>}
 <details><summary>Do I need an ISBN?</summary><p>Kindle ebooks can be published without one. For a standard paperback or hardcover, use your own ISBN or request a free KDP ISBN for that format. Free KDP ISBNs are limited to KDP. Use a separate ISBN for each print format.</p><a href="https://kdp.amazon.com/en_US/help/topic/GTJ8LBXL6Z4WV5QX" target="_blank" rel="noreferrer">Read Amazon’s ISBN guide ↗</a></details>
 <button className="pub-main" onClick={proof}>Check print layout →</button></article>
}
