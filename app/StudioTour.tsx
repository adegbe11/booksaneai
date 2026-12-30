'use client';
import {useRef,useState} from 'react';
import {Expand,X} from 'lucide-react';

const scenes=[
 ['write','Write','Organize your chapters and edit the manuscript in one place.','The chapter list, writing area and book details in BookSane'],
 ['design','Design','Compare two facing pages as you adjust the font and line spacing.','BookSane’s style gallery beside a two-page book preview'],
 ['print','Paperback','Check your chapter openings, margins and page numbers before printing.','A formatted chapter opening in the print preview'],
 ['ebook','Ebook','Check your ebook formatting in the Kindle, phone and tablet previews. Change the text size to see how the lines wrap.','BookSane’s ebook preview with device and reading controls'],
 ['export','Export','Download a PDF for print, an EPUB for readers or an editable copy to keep for later.','BookSane download options for print, ebook and project files']
] as const;
export default function StudioTour(){
 const [step,select]=useState(3);
 const [file,,caption,alt]=scenes[step];
 const dialog=useRef<HTMLDialogElement>(null);
 function centerPreview(){
  const pane=dialog.current?.querySelector('figure>div');
  if(pane) pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2;
 }
 return <section className="studioWalk" id="studio" aria-labelledby="tourHeading">
 <h2 id="tourHeading">Explore the online book editor</h2>
 <button className="studioShot" aria-label="Enlarge editor preview" onClick={()=>{dialog.current?.showModal();centerPreview()}}>
 <img key={file} loading="lazy" src={'/site/'+file+'.webp'} alt={alt}/>
 <Expand size={18}/>
 </button>
 <div className="studioSteps" role="group" aria-label="Editor views">
 {scenes.map(([id,label],i)=><button type="button" key={id} aria-pressed={i===step} onClick={()=>select(i)}>{label}</button>)}
 </div>
 <p aria-live="polite">{caption}</p>
 <dialog className="tourDialog" ref={dialog} aria-label="Studio tour" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
 <div className="tourBar"><div role="group" aria-label="Explore the editor" className="tourSwitch">
 {scenes.map(([id,label],i)=><button key={id} type="button" aria-pressed={i===step} aria-controls="tourView" onClick={()=>select(i)}>{label}</button>)}
 </div><button aria-label="Close preview" onClick={()=>dialog.current?.close()}><X size={21}/></button></div>
 <figure id="tourView"><div><img onLoad={centerPreview} key={file} src={'/site/'+file+'.webp'} alt={alt}/></div><figcaption aria-live="polite">{caption}</figcaption></figure>
 </dialog>
 </section>
}
