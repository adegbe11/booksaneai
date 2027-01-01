import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,BookOpen,Tablet,Smartphone,Maximize2,Minimize2} from 'lucide-react';
import {MeasuredPages} from './BookPreview';
import {resolveDesign} from '@/lib/studio/themes';
import {ebookHtml} from '@/lib/studio/publication';
import type {StudioProject} from '@/lib/studio/model';

type Props={
  project:StudioProject; id:string; design:()=>void; proof:()=>void;
  select:(id:string)=>void; apply:(design:StudioProject['design'])=>void
};
type Layout={doc:Document;pages:HTMLElement[];starts:number[];owners:number[];revision:number};
const modes=[['Print',BookOpen],['Tablet',Tablet],['Phone',Smartphone]] as const;

export default function LiveChapter({project,id,design,proof,select,apply}:Props){
  const [device,setDevice]=useState(0);
  const [large,expand]=useState(false);
  const [layout,setLayout]=useState<Layout>();
  const [failed,fail]=useState(false);
  const [offset,turn]=useState(0);
  const [night,darken]=useState(false);
  const [readerHtml,load]=useState('');
  const [previous,remember]=useState<Pick<StudioProject['design'],'recto'|'fontSize'|'lineHeight'|'opening'>>();
  const style=resolveDesign(project.design);
  const stage=useRef<HTMLDivElement>(null);
  const reader=useRef<HTMLIFrameElement>(null);
  const chapter=Math.max(0,project.sections.findIndex(s=>s.id===id));
  const starts=layout?.starts||[];
  const start=Math.max(0,starts[chapter]??0);
  const total=layout?.pages.length||0;
  const index=Math.max(0,Math.min(total-1,start+offset));
  const owner=layout?.owners[index]??-1;
  const current=project.sections[owner];
  const ready=layout?.revision===project.revision && total>0;
  useEffect(()=>{turn(0)},[id,device]);
  useEffect(()=>{
    function close(e:KeyboardEvent){if(e.key==='Escape'){expand(false);setDevice(0)}}
    window.addEventListener('keydown',close);
    return ()=>window.removeEventListener('keydown',close);
  },[]);
  useEffect(()=>{
    if(!device)return;
    const t=setTimeout(()=>load(ebookHtml(project,night?'dark':'white',device===2?15:17).replace('</style>', 'html{scrollbar-width:thin;color-scheme:'+(night?'dark':'light')+'}</style>')),300);
    return ()=>clearTimeout(t);
  },[project,night,device]);
  function locate(){
    const doc=reader.current?.contentDocument;
    const section=doc?.getElementById('book-section-'+chapter);
    if(section)doc?.defaultView?.scrollTo(0,Math.max(0,section.getBoundingClientRect().top+(doc.defaultView?.scrollY||0)-22));
  }
  useEffect(locate,[chapter]);
  function measure(doc:Document){
    const pages=Array.from(doc.querySelectorAll<HTMLElement>('.pagedjs_page'));
    const starts=project.sections.map((_,i)=>pages.findIndex(p=>p.querySelector('#section-'+i)));
    // Front pages print in a fixed order, so ask each page which section it carries.
    let last=-1;
    const owners=pages.map(p=>{const s=p.querySelector<HTMLElement>('.pagedjs_page_content .book-section');const n=(s?.id||s?.dataset.id||'').match(/^section-(\d+)$/);if(n)last=Number(n[1]);return last});
    const css=doc.createElement('style');
    css.textContent='html,body{overflow:hidden!important;background:transparent!important;margin:0!important}.pagedjs_pages{display:block!important;padding:0!important}.pagedjs_page{position:absolute!important;top:0;left:0;transform-origin:top left;margin:0!important;visibility:hidden;box-shadow:none!important}';
    doc.head.append(css);
    setLayout({doc,pages,starts,owners,revision:project.revision});
    fail(!pages.length);
  }
  useEffect(()=>{
    const box=stage.current,page=layout?.pages[index];
    if(!box||!page||device)return;
    function fit(){
      if(!box||!page||!page.offsetWidth)return;
      const scale=Math.min(box.clientWidth/page.offsetWidth,box.clientHeight/page.offsetHeight);
      page.style.transform='translate('+((box.clientWidth-page.offsetWidth*scale)/2)+'px,'+((box.clientHeight-page.offsetHeight*scale)/2)+'px) scale('+scale+')';
      page.style.visibility='visible';
      layout?.doc.defaultView?.scrollTo(0,0);
    }
    const observer=new ResizeObserver(fit);
    observer.observe(box);fit();
    return ()=>{observer.disconnect();page.style.visibility='hidden'};
  },[layout,index,device,large]);
  const sparse=layout?.pages.findIndex((p,i)=>{
    const text=p.querySelector('.pagedjs_page_content')?.textContent?.trim();
    return !!text && text.length<190 && !starts.includes(i) && i>start && (starts.includes(i+1)||i===total-1) && !!p.querySelector('.chapter p') && !p.querySelector('img,table');
  })??-1;
  return <section className={'proofShelf'+(large?' expanded':'')} aria-label="Book preview">
    <div className="proofTop">{large&&<div>{modes.map(([name,Icon],i)=><button key={name} aria-pressed={device===i} onClick={()=>{setDevice(i);if(i)setLayout(undefined);fail(false)}}><Icon size={14}/>{name}</button>)}</div>}
    <button aria-label={large?'Reduce preview':'Enlarge preview'} onClick={()=>{if(large){setDevice(0);fail(false)}expand(!large)}}>{large?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button></div>
    <div className={'proofStage mode'+device} ref={stage}>
      {device?<iframe sandbox="allow-same-origin" title="Reading preview" ref={reader} srcDoc={readerHtml} onLoad={locate}/>:<MeasuredPages project={project} sectionId="" onLayout={measure} onPages={(_,error)=>fail(error)}/>}
      {!device&&(!ready||failed)&&<span role="status">{failed?'Layout failed. Check the manuscript.':'Setting pages…'}</span>}
    </div>
    <div className="proofTurns">
      <button aria-label={device?'Previous chapter':'Previous page'} disabled={device?!chapter:!ready||!index} onClick={()=>device?select(project.sections[chapter-1].id):turn(index-start-1)}><ChevronLeft size={18}/></button>
      {device?<button onClick={()=>darken(!night)}>{night?'Light':'Dark'} reading</button>:large?<label>Page <select aria-label="Go to page" disabled={!ready} value={index} onChange={e=>turn(Number(e.target.value)-start)}>{layout?.pages.map((_,i)=><option value={i} key={i}>{i+1}</option>)}</select> of {total||'…'}</label>:<span>{total?'Page '+(index+1)+' of '+total:'…'}</span>}
      <button aria-label={device?'Next chapter':'Next page'} disabled={device?chapter===project.sections.length-1:!ready||index>=total-1} onClick={()=>device?select(project.sections[chapter+1].id):turn(index-start+1)}><ChevronRight size={18}/></button>
    </div>
    {!device&&ready&&current&&owner!==chapter&&<button className="jumpBook" onClick={()=>{select(current.id);expand(false)}}>Edit {current.title}</button>}
    {large&&!device&&ready&&sparse>=0&&<button className="jumpBook" onClick={()=>turn(sparse-start)}>Short chapter ending · See page {sparse+1}</button>}
    {large&&<div className="proofMore"><div className="openingTools" aria-label="Chapter styling">
      <button aria-pressed={style.dropCap!=='none'} onClick={()=>apply({...project.design,dropCap:style.dropCap==='none'?'plain':'none'})}><b>A</b> Drop cap</button>
      <button aria-pressed={style.ornament!=='none'} onClick={()=>apply({...project.design,ornament:style.ornament==='none'?'diamond':'none'})}><b>◇</b> Ornament</button>
    </div>
    <div className="proofLinks"><button onClick={design}>All styles</button>
    <button onClick={()=>{if(previous){apply({...project.design,...previous});remember(undefined)}else{const {recto,fontSize,lineHeight,opening}=project.design;remember({recto,fontSize,lineHeight,opening});apply({...project.design,recto:false,fontSize:Math.min(project.design.fontSize,10.5),lineHeight:1.3,opening:.45})}}}>{previous?'Undo compact':'Compact layout'}</button>
    <button onClick={()=>{expand(false);proof()}}>Check print</button></div></div>}
  </section>;
}
