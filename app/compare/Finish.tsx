'use client';
import {inspectLayout,proofCheck,RULES,type LayoutFacts} from '@/lib/studio/proof';
import {defaultCover,ebookCoverBase64,wrapGeometry,wrapPdf,coverWords,coverImages,PRINTERS,type Printer} from '@/lib/studio/cover';
import {useEffect,useMemo,useState,useRef} from 'react';
import {analyzeBook} from '@/lib/studio/analysis';
import {projectWords,STORES,type StudioProject} from '@/lib/studio/model';
import Typesetter from './Typesetter';
import {TRIMS,TRIM_IDS,themeById,coverSize} from '@/lib/studio/themes';
import {studioEpub,ebookHtml,STORE_NAMES,type EpubTarget} from '@/lib/studio/publication';
import {MeasuredPages} from '@/components/studio/BookPreview';
import {ChevronLeft,ChevronRight,Maximize2,Minimize2,Minus,Plus,SlidersHorizontal,BookOpen,ClipboardCheck,Download,X} from 'lucide-react';
import {saveProject} from '@/lib/studio/store';

export default function Finish({initial,back,restored,home='/compare'}:{home?:string;restored:boolean;initial:StudioProject;back:(book:StudioProject)=>void}){
 const [p,set]=useState(()=>({...initial,cover:initial.cover||defaultCover()})),[mode,view]=useState('Paperback'),[angle,turn]=useState(-26);
 const [pages,count]=useState<number|null>(null),[failed,layoutError]=useState(false);
 const [target,store]=useState<EpubTarget>('universal'),[busy,wait]=useState(false),[message,say]=useState('');
 const [art,display]=useState('');
 const leaving=useRef(false);
 const revision=useRef(initial.revision);
 useEffect(()=>{
  let active=true;
  const timer=setTimeout(()=>{ebookCoverBase64(p).then(url=>{if(active)display(url||'')}).catch(()=>{if(active)display('')})},250);
  return ()=>{active=false;clearTimeout(timer)}
 },[p]);
 const findings=useMemo(()=>analyzeBook(p).notes,[p]);
 const [local,setLocal]=useState(true);
 const [pdfx,enableX]=useState(false);
 const printsHere=useRef<Promise<boolean>>(Promise.resolve(true));
 useEffect(()=>{printsHere.current=fetch('/api/publish/pdf',{cache:'no-store'}).then(res=>res.json()).then(data=>{setLocal(!!data.localPrint);enableX(data.pdfx===true);return !!data.localPrint}).catch(()=>{enableX(false);return true})},[]);
 const [printer,selectPrinter]=useState<Printer>(initial.cover?.printer||'kdp');
 const [proof,record]=useState<{project:StudioProject;facts:LayoutFacts}|null>(null);
 const [baseline,pin]=useState<{design:StudioProject['design'];pages:number}|null>(null);
 useEffect(()=>{window.scrollTo(0,0)},[]);
 const [panel,panelSet]=useState(0),[expanded,expand]=useState(false),[sheetOpen,toggleSheet]=useState(false);
 const [zoom,magnify]=useState(1),[pageNum,turnPage]=useState(1);
 const tools=['Details','Layout','Checks','Export'];
 const icons=[BookOpen,SlidersHorizontal,ClipboardCheck,Download];
 const pane=useRef<HTMLElement>(null);
 function showPanel(i:number){panelSet(i);toggleSheet(true);expand(false);requestAnimationFrame(()=>pane.current?.scrollTo(0,0))}
 useEffect(()=>{const dismiss=(e:KeyboardEvent)=>{if(e.key==='Escape'){expand(false);toggleSheet(false)}};window.addEventListener('keydown',dismiss);return()=>window.removeEventListener('keydown',dismiss)},[]);
 const frame=useRef<Document|null>(null);
 const facts=proof?.project===p?proof.facts:null;
 useEffect(()=>{
  if(!facts||mode!=='Paperback')return;
  const doc=frame.current;
  const page=doc?.querySelector<HTMLElement>('.pagedjs_page');
  const sheet=doc?.querySelector<HTMLElement>('.pagedjs_pages');
  const host=doc?.defaultView?.frameElement;
  if(!doc||!sheet||!page||!host)return;
  const win=doc.defaultView!;
  const leaves=Array.from(doc.querySelectorAll<HTMLElement>('.pagedjs_page'));
  const position=()=>{const index=leaves.findIndex(el=>el.getBoundingClientRect().bottom>host.clientHeight*.3);if(index>=0)turnPage(index+1)};
  const fit=()=>{const current=leaves.find(el=>el.getBoundingClientRect().bottom>host.clientHeight*.3)||page;
    sheet.style.zoom=String(zoom*Math.min((host.clientHeight-50)/page.offsetHeight,(host.clientWidth-36)/(page.offsetWidth+36)));
    win.scrollBy(0,current.getBoundingClientRect().top-18);position()};
  win.addEventListener('scroll',position,{passive:true});
  const observer=new ResizeObserver(fit);observer.observe(host);fit();
  return ()=>{observer.disconnect();win.removeEventListener("scroll",position)}
 },[facts,mode,zoom]);
 const checks=useMemo(()=>facts?proofCheck(p,facts,printer,{mode:'none'},{pdfx}).filter(i=>i.area==='interior'):[],[p,facts,printer,pdfx]);
 const issues=checks.filter(i=>i.level!=='pass');
 const format=(patch:Partial<StudioProject['design']>)=>{say('');set({...p,design:{...p.design,...patch}})};
 function visit(n:number){
  toggleSheet(false);view('Paperback');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   const page=frame.current?.querySelectorAll('.pagedjs_page')[n-1];
   if(page)frame.current?.defaultView?.scrollBy({top:page.getBoundingClientRect().top-18,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }));
 }
 const blocked=busy||findings.some(f=>f.level==='error');
 const epub=useMemo(()=>mode==='Paperback'?'':ebookHtml(p,'white',mode==='Kindle'?16:19),[p,mode]);
 const dimensions=pages?coverSize(p.design.trim,pages,p.publishing?.paper):null;
 const [saved,remember]=useState<typeof p|null>(()=>restored&&initial.cover?p:null);
 useEffect(()=>{if(saved===p)return;const warn=(e:BeforeUnloadEvent)=>{if(leaving.current)return;e.preventDefault();e.returnValue=''};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn)},[saved,p]);
 async function run(kind:'pdfx'|'save'|'zip'|'pdf'|'epub'|'edit'|'booksane'|'cover'|'write'|'store'){
  wait(true);say('');
  try{
   const copy={...p,revision:revision.current+1,updatedAt:Date.now()};
   if(kind!=='booksane'){
    await saveProject(copy,true);
    revision.current=copy.revision;
    remember(p);
    window.history.replaceState(null,'',home+'?book='+encodeURIComponent(copy.id));
    if(kind==='save'){say('');return}
   }
   if(['edit','cover','write','store'].includes(kind)){leaving.current=true;location.assign('/editor?design='+encodeURIComponent(p.id)+'&step='+kind);return}
   let blob:Blob;
   if(kind==='pdf'||kind==='pdfx'||kind==='zip'){
    const useX=kind==='pdfx'||(kind==='zip'&&printer==='ingram'&&pdfx);
    const local=await printsHere.current;
   if(local&&kind==='pdf'){say('Choose Save as PDF at actual size. Turn off browser headers and footers.');await (await import('@/lib/studio/print-local')).localPrint(copy);return}
    if(!local){
    say('Rendering print proof…');
    const res=await fetch('/api/publish/pdf'+(useX?'?format=pdfx':''),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(copy)});
    if(!res.ok)throw Error((await res.json()).error||'PDF export failed.');
    blob=await res.blob();
    if(await blob.slice(0,5).text()!=='%PDF-')throw Error('The server did not return a PDF.');
    }else blob=new Blob();
    if(kind==='zip'){
     const {publishingKit}=await import('@/lib/studio/kit');
     const report=[local?'Save the print interior separately from the editor.':useX?'PDF/X-1a interior proof. Cover is a separate standard PDF.':'Standard PDF interior proof.',PRINTERS[printer].name+' interior review',pages+' measured pages',TRIMS[p.design.trim].label,themeById(p.design.theme).name+' · '+p.design.fontSize+' pt',...findings.map(f=>f.level+' — '+f.message),...checks.map(i=>i.level+' — '+i.title+' '+(i.detail||'')+(i.pages?.length?' Pages '+i.pages.join(', '):''))].join('\n');
     const jpeg=await ebookCoverBase64(copy);
     const geometry=wrapGeometry(copy.design.trim,facts!.pages,copy.publishing?.paper,printer);
     const wrap=facts!.pages>=RULES[printer].minPages?await wrapPdf(geometry,{words:coverWords(copy),settings:copy.cover,...await coverImages(copy.cover)},copy.title):undefined;
     blob=await publishingKit(copy,local?null:blob,report,say,jpeg?{jpeg,wrap}:undefined);
    }
   }else if(kind==='epub')blob=await studioEpub(copy,target,await ebookCoverBase64(copy));
   else blob=new Blob([JSON.stringify(copy)],{type:'application/json'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);
   a.download=(p.title||'Book').replace(/[^\p{L}\p{N} _-]/gu,'')+(kind==='epub'?'-'+target:'')+(kind==='pdfx'?'-PDFX.pdf':'.'+kind);
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);say(kind==='booksane'?'Backup download started.':'Saved in your library. Download started.');
  }catch(e){say(e instanceof Error?e.message:'Could not finish. Please retry.')}finally{wait(false)}
 }
 return <div className={expanded?"finish immersive":"finish"}>
 <div className="finishTop"><div className="folio"><small>BOOKSANE / STUDIO</small><h1>{p.title||'Untitled book'}</h1><p>{themeById(p.design.theme).name} · {projectWords(p).toLocaleString()} words · {saved===p?'Saved on this device':'Save to keep changes'}</p></div>
 <div className="actions"><button disabled={busy||saved===p} onClick={()=>run('save')}>{saved===p?'✓ Saved':'Save book'}</button><button onClick={()=>showPanel(3)}>Export ↓</button></div></div>
 <nav className="bookflow" aria-label="Book workspace">{(['write','edit','cover','store'] as const).map((v,i)=><button disabled={busy} key={v} onClick={()=>run(v)}>{['Write','Design','Cover','Store'][i]}</button>)}<strong aria-current="step">Finish</strong><button className="compareLink" disabled={busy} onClick={()=>back({...p,revision:revision.current})}>{home==='/format'?'Change style':'Compare styles'}</button></nav>
 {message&&<div className="flash" role="status">{message}</div>}
 <div className="desk">
 <div className="reader">
 <div className="modes">{['Paperback','Kindle','Tablet','3D cover'].map(m=><button key={m} aria-pressed={mode===m} onClick={()=>view(m)}>{m}</button>)}</div>
 <button className="enlarge" aria-label={expanded?'Exit reading mode':'Reading mode'} onClick={()=>{toggleSheet(false);expand(!expanded)}}>{expanded?<Minimize2 size={18}/>:<Maximize2 size={18}/>}</button>
 <MeasuredPages hidden={mode!=='Paperback'} project={p} sectionId="" onLayout={doc=>{frame.current=doc;record({project:p,facts:inspectLayout(doc)})}} onPages={(n,e)=>{count(n);layoutError(e)}}/>
 {mode==='3D cover'?<div className="turntable"><div className="volume" style={{transform:'rotateY('+angle+'deg)',aspectRatio:TRIMS[p.design.trim].size.replace(/[a-z]/g,'').replace(' ',' / ')}}>
 {art?<img className="realJacket" alt="Current ebook cover" src={"data:image/jpeg;base64,"+art}/>:<div className="jacket"><small>{p.author}</small><strong>{p.title}</strong><span>✦</span></div>}<div className="leaves" style={{width:Math.max(7,(dimensions?.spine||0)*42)}}/></div>
 <label>Rotate book<input type="range" min="-72" max="0" value={angle} onChange={e=>turn(+e.target.value)}/></label>
 <p>3D simulation. Edit the artwork in Cover.</p></div>:mode!=='Paperback'?<iframe className={'deviceProof '+mode} sandbox="" title={mode+' reading simulation'} srcDoc={epub}/>:null}
 {mode==='Paperback'&&facts&&<div className="pageTools">
 <button aria-label="Previous page" disabled={pageNum<=1} onClick={()=>visit(pageNum-1)}><ChevronLeft size={17}/></button>
 <span>{pageNum} / {facts.pages}</span>
 <button aria-label="Next page" disabled={pageNum>=facts.pages} onClick={()=>visit(pageNum+1)}><ChevronRight size={17}/></button>
 <button aria-label="Zoom out" disabled={zoom<=.8} onClick={()=>magnify(Math.max(.8,zoom-.2))}><Minus size={16}/></button>
 <button onClick={()=>magnify(1)}>{zoom===1?'Fit':Math.round(zoom*100)+'%'}</button>
 <button aria-label="Zoom in" disabled={zoom>=2} onClick={()=>magnify(Math.min(2,zoom+.2))}><Plus size={16}/></button></div>}
 <p aria-live="polite">{failed?'Layout failed. Check your manuscript.':pages?pages+' print pages · '+TRIMS[p.design.trim].label+(pages>=24&&printer==='kdp'?' · '+dimensions?.spine.toFixed(3)+' in estimated spine':''):'Measuring print pages…'}</p>
 </div>
 <div className="inspectorDock">
 <div className="toolTabs">{tools.map((label,i)=>{const Icon=icons[i];return <button key={label} aria-pressed={i===panel} onClick={()=>showPanel(i)}><Icon size={18}/>{label}{i===2&&!!issues.length&&<em/>}</button>})}</div>
 {sheetOpen&&<button aria-label="Dismiss panel" className="veil" onClick={()=>toggleSheet(false)}/>}
 <aside ref={pane} className={sheetOpen?'shown':''}><button className="closeSheet" aria-label="Close settings" onClick={()=>toggleSheet(false)}><X size={18}/></button><h2>{['Book details','Page layout','Publication checks','Export book'][panel]}</h2><fieldset disabled={busy}>
 <div hidden={panel!==0}>
 <label>Book title<input value={p.title} onChange={e=>set({...p,title:e.target.value})}/></label>
 <label>Author<input value={p.author} onChange={e=>set({...p,author:e.target.value})}/></label>
 <button className="backup" onClick={()=>showPanel(1)}>Adjust page layout →</button></div><div hidden={panel!==1}><label>Print size<select value={p.design.trim} onChange={e=>set({...p,design:{...p.design,trim:e.target.value as typeof p.design.trim}})}>{TRIM_IDS.map(t=><option key={t} value={t}>{TRIMS[t].label}</option>)}</select></label>
 <div className="typography">
 <label>Text size<select value={p.design.fontSize} onChange={e=>format({fontSize:Number(e.target.value)})}>{Array.from(new Set([p.design.fontSize,9,10,10.5,11,11.5,12,13,14,16,18,20,22,24])).sort((a,b)=>a-b).map(n=><option value={n} key={n}>{n} pt</option>)}</select></label>
 <label>Line spacing<select value={p.design.lineHeight} onChange={e=>format({lineHeight:Number(e.target.value)})}>{Array.from(new Set([p.design.lineHeight,1.2,1.35,1.5,1.65,1.8,2])).sort((a,b)=>a-b).map(n=><option key={n}>{n}</option>)}</select></label>
 </div>
 <Typesetter design={p.design} change={format} notify={say}/>
 <div className="presets"><button onClick={()=>format({fontSize:11,lineHeight:1.5})}>Standard</button><button onClick={()=>format({fontSize:18,lineHeight:1.5})}>Large print</button></div>
 {baseline&&<div className="budget"><b>Comparison layout · {baseline.pages} pages</b><p>{facts?(facts.pages===baseline.pages?'Same page count':Math.abs(facts.pages-baseline.pages)+' pages '+(facts.pages>baseline.pages?'longer':'shorter')):'Measuring changes…'}</p><button onClick={()=>format(baseline.design)}>Restore comparison layout</button></div>}
 <button className="backup" disabled={!facts} onClick={()=>facts&&pin({design:p.design,pages:facts.pages})}>{baseline?'Replace comparison':'Remember layout to compare'}</button>
 </div><div hidden={panel!==2}><h3>Print check</h3>
 <label>Paperback printer<select value={printer} onChange={e=>{const printer=e.target.value as Printer;selectPrinter(printer);set({...p,cover:{...p.cover,printer}})}}>{(['kdp','ingram'] as const).map(k=><option key={k} value={k}>{PRINTERS[k].name}</option>)}</select></label>
 <div aria-live="polite" className="report">{!facts?<p>{failed?'Unable to check pages.':'Inspecting pages…'}</p>:<>
 {facts.pages%2===1&&<p>The preview has {facts.pages} pages. Print checks count a blank reverse side for a total of {facts.pages+1}.</p>}<b>{checks.length-issues.length} of {checks.length} interior checks passed</b>
 {issues.map((item,k)=><div className={item.level} key={k}><strong>{item.title}</strong><p>{item.detail}</p>
 {item.pages?.slice(0,8).map(n=><button key={n} onClick={()=>visit(n)}>Page {n}</button>)}
 {item.fix==='gutter'&&<button onClick={()=>format({gutter:Math.max(.75,RULES[printer].gutter(facts.pages+facts.pages%2))})}>Adjust inside margin</button>}
 {item.fix==='endpage'&&!p.design.endBlank&&<button onClick={()=>format({endBlank:true})}>Add blank last page</button>}
 </div>)}
 <details><summary>Passed checks</summary>{checks.filter(i=>i.level==='pass').map((i,k)=><p key={k}>✓ {i.title}</p>)}</details>
 <p>Interior guidance only. Confirm the final files with your printer.</p></>}</div>
 <h3>Manuscript checks</h3>{!findings.length?<p>✓ No manuscript issues detected.</p>:findings.map((f,i)=><p key={i}>{f.level==='error'?'Required':'Review'} · {f.message}</p>)}
 <details><summary>Import notes</summary>{p.importReport?.messages.map((m,i)=><p key={i}>{m}</p>)}{!p.importReport?.messages.length&&<p>No import warnings.</p>}</details>
 </div><div hidden={panel!==3}>
 <button className="reviewLink" onClick={()=>showPanel(2)}>{facts?(issues.length+findings.length? (issues.length+findings.length)+(issues.length+findings.length===1?' item to review →':' items to review →'):'Review checks →'):'Measuring pages…'}</button>
 <p>{local?'Your browser prepares the PDF on this device. Choose Save as PDF at actual size and turn off headers and footers.':'PDF generation sends your book to the server. Review the file before publishing.'}</p>
 <div className="kit" id="downloads"><strong>Publishing kit</strong><p>{local?'Save your interior separately using Print.':'Includes a print proof.'} Ebook cover, six EPUB editions, backup and report. {facts&&facts.pages>=RULES[printer].minPages?'Includes print cover proof.':'Print cover omitted below the printer minimum.'} Store editions filter your review links.</p>
 <button disabled={blocked||!facts||!pages||failed} onClick={()=>run('zip')}>Download kit (.zip) ↓</button></div>
 <button disabled={blocked||!facts||!pages||failed} onClick={()=>run('pdf')}>{local?'Print or save as PDF':issues.length?'Download proof PDF ↓':'Download print PDF ↓'}</button>
 {printer==='ingram'&&<>{pdfx?<><button disabled={blocked||!facts||failed} onClick={()=>run('pdfx')}>Download PDF/X-1a interior ↓</button><p>The kit includes this PDF/X interior. Check the separate cover proof with your printer.</p></>:<p>PDF/X conversion is unavailable here. The kit contains a standard PDF.</p>}</>}
 <label>eBook edition<select value={target} onChange={e=>store(e.target.value as EpubTarget)}><option value="universal">Universal EPUB</option>{STORES.map(s=><option key={s} value={s}>{STORE_NAMES[s]}</option>)}</select></label>
 <button disabled={blocked} onClick={()=>run('epub')}>Download EPUB ↓</button>
 <button className="backup" onClick={()=>run('booksane')}>Save editable backup</button>{saved===p&&<a href="/press" style={{display:"block",textAlign:"center",marginTop:16}}>Batch export saved books →</a>}
 </div></fieldset><p role="status">{message||(busy?'Preparing your book…':'')}</p></aside></div>
 </div></div>
}
