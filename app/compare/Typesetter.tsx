'use client';
import {useEffect,useState} from 'react';
import {CHOICES,FONT_IDS,FONTS} from '@/lib/studio/themes';
import {readProject,newProject,type StudioProject} from '@/lib/studio/model';
type Design=StudioProject['design'];
const ranges=[
 ['tracking','Letter spacing','%',-1,5,.25,0],['outside','Outer margin','in',.5,1,.05,.65],
 ['opening','Chapter top space','in',0,1.5,.1,.8],['indent','Paragraph indent','em',0,3,.1,1.2],
 ['minLines','Minimum lines at a page break','',2,5,1,2]
] as const;
const key='booksane.styles.v1';
export default function Typesetter({design:d,change,notify}:{design:Design;change:(d:Partial<Design>)=>void;notify:(msg:string)=>void}){
 const [saved,set]=useState<{name:string;design:Design}[]>([]);
 const [name,type]=useState('');
 useEffect(()=>{try{const arr=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(arr))set(arr.filter(s=>typeof s?.name==='string'&&s.design))}catch{}},[]);
 function save(){
  const title=name.trim();
  if(!title)return;
  try{
   const next=[{name:title,design:d},...saved.filter(s=>s.name!==title)];
   localStorage.setItem(key,JSON.stringify(next));set(next);type('');notify('Saved on this device.');
  }catch{notify('Browser storage unavailable.')}
 }
 function apply(i:number){
  try{
   const clean=readProject({...newProject(),design:saved[i].design}).design;
   change({...Object.fromEntries(Object.keys(d).map(k=>[k,undefined])),...clean});
  }catch{notify('This style is invalid.')}
 }
 return <details className="typesetter"><summary>Typography &amp; layout</summary>
 {saved.length>0&&<label>My styles<select value="" onChange={e=>{if(e.target.value)apply(Number(e.target.value))}}><option value="">Apply saved layout</option>{saved.map((s,i)=><option key={i} value={i}>{s.name}</option>)}</select></label>}
 {(['bodyFont','headingFont'] as const).map(f=><label key={f}>{f==='bodyFont'?'Body font':'Heading font'}<select value={d[f]||''} onChange={e=>change({[f]:e.target.value||undefined})}><option value="">Theme font</option>{FONT_IDS.map(id=><option key={id} value={id}>{FONTS[id].label}</option>)}</select></label>)}
 {(['chapterLabel','ornament','runningHead','pageNumber','dropCap'] as const).map((field,i)=><label key={field}>{['Chapter numbering','Ornament','Running header','Page number','Drop cap'][i]}<select value={d[field]||''} onChange={e=>change({[field]:e.target.value||undefined})}><option value="">Theme default</option>{Object.entries(CHOICES[field]).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>)}
 {ranges.map(([k,label,unit,min,max,step,v])=><label key={k}>{label} · {d[k]??v} {unit}<input aria-label={label} type="range" min={min} max={max} step={step} value={d[k]??v} onChange={e=>change({[k]:Number(e.target.value)})}/></label>)}
 <label>Hyphenation<select value={d.hyphenate!==false?'auto':'manual'} onChange={e=>change({hyphenate:e.target.value==='auto'})}><option value="auto">Divide long words</option><option value="manual">Keep words whole</option></select></label>
 <label>Save this layout<input placeholder="Style name" value={name} maxLength={50} onChange={e=>type(e.target.value)}/></label>
 <button type="button" disabled={!name.trim()} onClick={save}>{saved.some(s=>s.name===name.trim())?'Replace saved style':'Save style'}</button>
 </details>
}
