'use client';
import {useEffect,useRef,useState} from 'react';
import {listProjects,saveProject} from '@/lib/studio/store';
import {newProject,type StudioProject} from '@/lib/studio/model';
import {structured,parseBook} from '@/lib/studio/structured';
import {analyzeBook} from '@/lib/studio/analysis';
import {trimInches} from '@/lib/studio/themes';
import ToolHeader from '@/components/site/ToolHeader';
import './production.css';

function download(file:Blob,name:string){
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
type Shape={kind:'Oval'|'Rectangle';x:number;y:number;w:number;h:number;ink:number[]};
const initial:Shape={kind:'Rectangle',x:10,y:15,w:80,h:70,ink:[90,28,63,38]};
export default function Production(){
 const [books,set]=useState<StudioProject[]>([]),[index,pick]=useState(0),[msg,say]=useState(''),[busy,wait]=useState(false);
 const [layers,draw]=useState<Shape[]>([initial,{kind:'Oval',x:28,y:32,w:44,h:30,ink:[0,24,64,0]}]),[active,select]=useState(1);
 useEffect(()=>{listProjects().then(rows=>set(rows.length?rows:[newProject(true)])).catch(()=>say('Library unavailable.'))},[]);
 const xml=useRef<HTMLInputElement>(null);
 const book=books[index];
 if(!book)return <main className="toolPage"><ToolHeader/><div className="toolBody"><p role="status">{msg||'Opening library…'}</p></div></main>;
 const notes=analyzeBook(book).notes;
 const [w,h]=trimInches(book.design.trim).map(n=>n*72);
 const layer=layers[active];
 function update(p:Partial<Shape>){draw(layers.map((s,i)=>i===active?{...s,...p}:s))}
 async function run(task:()=>Promise<void>){wait(true);say('');try{await task()}catch(e){say((e as Error).message)}finally{wait(false)}}
 async function exportAll(){
  const {default:Zip}=await import('jszip');
  const zip=new Zip();
  for(const [i,b] of books.entries()){
   const folder=zip.folder(String(i+1).padStart(3,'0'))!;
   const {xml,fo}=structured(b);
   folder.file('book.xml',xml);folder.file('book.fo',fo);
   folder.file('source.booksane',JSON.stringify(b));
   folder.file('review.txt',analyzeBook(b).notes.map(n=>n.message).join('\n')||'No automated findings. Manual review required.');
  }
  download(await zip.generateAsync({type:'blob'}),'BookSane-production.zip');
 }
 async function artwork(){
  const {PDFDocument,cmyk}=await import('pdf-lib');
  const pdf=await PDFDocument.create(),page=pdf.addPage([w,h]);
  for(const s of layers){
   const [c,m,y,k]=s.ink.map(n=>n/100),color=cmyk(c,m,y,k);
   const width=w*s.w/100,height=h*s.h/100,x=w*s.x/100,bottom=h*(100-s.y-s.h)/100;
   if(s.kind==='Oval')page.drawEllipse({x:x+width/2,y:bottom+height/2,xScale:width/2,yScale:height/2,color});
   else page.drawRectangle({x,y:bottom,width,height,color});
  }
  download(new Blob([new Uint8Array(await pdf.save())],{type:'application/pdf'}),'artwork.pdf');
 }
 return <main className="toolPage production"><ToolHeader/><div className="toolBody">
 <h1>Production tools</h1><p>Review a book for accessibility, move it to other publishing systems, or draw print artwork.</p>
 <label className="bookPick">Book<select value={index} onChange={e=>pick(+e.target.value)}>{books.map((b,i)=><option key={b.id} value={i}>{b.title}</option>)}</select></label>
 <p role="status">{msg}</p>
 <article className="toolCard"><h2>Manuscript and accessibility review</h2>
 {notes.length>0&&<ul className="findings">{notes.map((n,i)=><li key={i}>{n.message}</li>)}</ul>}<p>Automated checks cover headings, image descriptions, link text and tables. Review reading order and test with a screen reader before publishing.</p>
 <button className="toolButton" disabled={busy} onClick={()=>run(async()=>{await saveProject(book,true);location.assign('/editor?design='+encodeURIComponent(book.id)+'&step=write')})}>Open in editor</button></article>
 <article className="toolCard"><h2>Structured publishing</h2><p>Export all listed books as plain-text XML and XSL-FO for an external typesetter. Images and rich formatting stay in the included editable backups. Import BookSane XML to create a new local copy.</p>
 <div className="toolRow"><button className="toolButton" disabled={busy} onClick={()=>run(exportAll)}>Export all books</button>
 <button className="toolQuiet" onClick={()=>download(new Blob([structured(book).xml],{type:'application/xml'}),'example.xml')}>Example XML</button>
 <button className="toolQuiet" disabled={busy} onClick={()=>xml.current?.click()}>Import XML</button></div><input ref={xml} hidden aria-label="Import XML" type="file" accept=".xml" disabled={busy} onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void run(async()=>{if(f.size>5000000)throw Error('Choose XML under 5 MB.');const b=parseBook(await f.text());await saveProject(b,true);set([b,...books]);pick(0);say('Imported as a new book.')})}}/></article>
 <article className="toolCard"><h2>Vector artwork</h2><p>Arrange shapes on a page using your book’s trim size. The PDF uses DeviceCMYK. Screen colors are approximate. This separate artwork has no printer profile or bleed.</p>
 <div className="artboard"><svg role="img" aria-label="Artwork preview" viewBox={'0 0 '+w+' '+h}>{layers.map((s,i)=>{
 const rgb=s.ink.slice(0,3).map(n=>Math.round(255*(1-n/100)*(1-s.ink[3]/100)));
 const props={fill:'rgb('+rgb.join(',')+')',onClick:()=>select(i)};
 return s.kind==='Oval'?<ellipse key={i} {...props} cx={w*(s.x+s.w/2)/100} cy={h*(s.y+s.h/2)/100} rx={w*s.w/200} ry={h*s.h/200}/>:<rect key={i} {...props} x={w*s.x/100} y={h*s.y/100} width={w*s.w/100} height={h*s.h/100}/>
 })}</svg><div>
 <label>Layer<select value={active} onChange={e=>select(+e.target.value)}>{layers.map((l,i)=><option key={i} value={i}>{i+1} · {l.kind}</option>)}</select></label>
 <label>Shape<select value={layer.kind} onChange={e=>update({kind:e.target.value as Shape['kind']})}><option>Oval</option><option>Rectangle</option></select></label>
 {(['x','y','w','h'] as const).map((k,i)=><label key={k}>{['Left','Top','Width','Height'][i]} {layer[k]}%<input type="range" min={i<2?0:1} max={100-layer[(['w','h','x','y'] as const)[i]]} value={layer[k]} onChange={e=>update({[k]:+e.target.value})}/></label>)}
 {['Cyan','Magenta','Yellow','Black'].map((name,i)=><label key={i}>{name} {layer.ink[i]}%<input type="range" value={layer.ink[i]} onChange={e=>update({ink:layer.ink.map((v,j)=>i===j?+e.target.value:v)})}/></label>)}
 <div className="toolRow"><button className="toolQuiet" onClick={()=>{draw([...layers,{...layer}]);select(layers.length)}}>Duplicate</button>
 <button className="toolQuiet" disabled={layers.length===1} onClick={()=>{draw(layers.filter((_,i)=>i!==active));select(0)}}>Remove</button>
 <button className="toolButton" disabled={busy} onClick={()=>run(artwork)}>Download artwork PDF</button></div></div></div></article></div></main>
}
