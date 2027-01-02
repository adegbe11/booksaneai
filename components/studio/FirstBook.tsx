'use client';
import { Booksy } from '@/components/site/Drawings';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, FileText, HelpCircle, PenLine, Upload, X } from 'lucide-react';
import type { StudioProject } from '@/lib/studio/model';

export function StartingChoices({ returning, create, importBook, sample }: { returning: boolean; create: () => void; importBook: () => void; sample: () => void }) {
  return <section className="starting-choices" aria-label="Start your book">
    <div className="starting-heading"><span className="eyebrow">{returning ? 'YOUR PUBLISHING WORKSPACE' : 'WELCOME TO BOOKSANE'}</span><h1>{returning ? 'What would you like to work on?' : 'Let’s make your first book.'}</h1><p>Turn a manuscript into a print interior and an eBook.<br/>Start with your words. We’ll guide you through the rest.</p></div>
    <div className="starting-paths">
      <button className="starting-path recommended" aria-label="Import manuscript" onClick={importBook}><span className="path-icon"><Upload size={24}/></span><span className="path-copy"><strong>I have a manuscript</strong><span>Bring a Word document or text file.<br/>Review the chapters, then design your book.</span><small>Import manuscript <ArrowRight size={15}/></small></span></button>
      <button className="starting-path" aria-label="Create a book" onClick={create}><span className="path-icon"><PenLine size={24}/></span><span className="path-copy"><strong>I’m starting from scratch</strong><span>Give your book a working title.<br/>Start writing in a clean chapter.</span><small>Create a book <ArrowRight size={15}/></small></span></button>
    </div>
    <div className="sample-invitation"><BookOpen size={19}/><div><strong>Want to see how it works first?</strong><span>Try writing, design, and export with an editable sample.</span></div><button onClick={sample}>Open sample book <ArrowRight size={15}/></button></div>
    <ol className="workflow-map" aria-label="The publishing workflow"><li><span>1</span><div><strong>Manuscript</strong><small>Your words and chapters</small></div></li><li><span>2</span><div><strong>Design</strong><small>See your book’s pages</small></div></li><li><span>3</span><div><strong>Export</strong><small>Download PDF and EPUB</small></div></li></ol>
  </section>;
}

function useDialog(ref: React.RefObject<HTMLDialogElement | null>, close: () => void) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const trigger = document.activeElement as HTMLElement | null;
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>('input')?.focus();
    return () => { dialog.close(); if (trigger?.isConnected) trigger.focus(); };
  }, [ref]);
  return { onCancel: (event: React.SyntheticEvent) => { event.preventDefault(); close(); } };
}

import {bindings,type Binding} from '@/lib/studio/bindings';
import './binding.css';

export function BookSetup({ create, close }: { create: (title: string, author: string, subtitle:string, binding:Binding) => void; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [title,setTitle] = useState('');
  const [author,setAuthor] = useState('');
  const [subtitle,setSubtitle] = useState('');
  const [binding,setBinding] = useState<Binding>('Emerald');
  const [opening,setOpening] = useState(false);
  const events = useDialog(ref, close);
  useEffect(()=>{
    if(!opening) return;
    const id = window.setTimeout(()=>create(title.trim()||'Untitled book',author.trim(),subtitle.trim(),binding),
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 420);
    return ()=>clearTimeout(id);
  },[opening,create,title,author,subtitle,binding]);
  return <dialog ref={ref} {...events} className="studio-modal bind-window" aria-labelledby="setup-heading">
    <button type="button" className="modal-close" aria-label="Cancel book setup" onClick={close}><X size={19}/></button>
    <div className="bind-grid">
      <div className="bind-display">
        <div aria-hidden="true" className={'bind-volume'+(opening?' unfolding':'')}>
          <div className="bind-front" style={{backgroundColor:bindings[binding],color:binding==='Ivory'?'#67431f':'#f6d799'}}>
            <div className="bind-frame">
              <svg viewBox="0 0 80 46" fill="none" stroke="currentColor" strokeWidth="1.2">
                {[0,1,2,3,4].map(i=><path key={i} d={`M40 40 Q${20+i*4} ${30-i*5} ${4+i*8} ${36-i*8} Q40 ${36-i*8} 40 40 Q40 ${36-i*8} ${76-i*8} ${36-i*8} Q${60-i*4} ${30-i*5} 40 40`}/>)}
              </svg>
              <div><strong style={{fontSize:title.length>43?'8cqi':title.length>22?'11cqi':'14cqi'}}>{title.trim()||'Your title'}</strong>
              {subtitle.trim()&&<em>{subtitle}</em>}</div>
              <span>{author.trim()||'✦'}</span>
            </div>
          </div>
        </div>
        <div className="bind-options" role="group" aria-label="Library cover colour">
          {(Object.keys(bindings) as Binding[]).map(name=><button type="button" key={name} title={name} aria-label={name} disabled={opening} aria-pressed={binding===name} onClick={()=>setBinding(name)}><span style={{background:bindings[name]}}/></button>)}
        </div>
      </div>
      <form onSubmit={e=>{e.preventDefault();setOpening(true)}}>
        <h2 id="setup-heading">Create a new book</h2>
        <label>Book title<input disabled={opening} placeholder="Enter a title" value={title} maxLength={250} onChange={e=>setTitle(e.target.value)}/></label>
        <label>Subtitle <small>Optional</small><input disabled={opening} placeholder="Add a subtitle" value={subtitle} maxLength={250} onChange={e=>setSubtitle(e.target.value)}/></label>
        <label>Author or pen name <small>Optional</small><input disabled={opening} placeholder="Your name" value={author} maxLength={250} onChange={e=>setAuthor(e.target.value)}/></label>
        <button className="primary" disabled={opening} type="submit">Create book <ArrowRight size={17}/></button>
        <button className="bind-blank" disabled={opening} type="button" onClick={()=>{setTitle('');setSubtitle('');setAuthor('');setOpening(true)}}>Start with a blank book</button>
      </form>
    </div>
  </dialog>;
}

export function WorkflowHelp({ mode, close, design, write, exportBook, sample }: { mode: 'write' | 'design'; close: () => void; design: () => void; write: () => void; exportBook: () => void; sample: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const events = useDialog(ref, close);
  return <dialog ref={ref} {...events} className="studio-modal setup-dialog workflow-help" aria-labelledby="help-heading"><button className="modal-close" aria-label="Close workflow help" onClick={close}><X size={19}/></button><Booksy pose="cheer" size={92} className="dialog-buddy"/><span className="eyebrow">QUICK GUIDE</span><h2 id="help-heading">One book. Three simple stages.</h2><p>{sample ? 'You’re working in an editable sample. Try changing a sentence or a style to see what happens.' : 'Use these stages in any order. Your manuscript stays editable throughout.'}</p><div className="help-stages"><button className={mode === 'write' ? 'current' : ''} onClick={() => { close(); write(); }}><span>1</span><div><strong>Write & organize</strong><p>Edit your words in the middle. Select chapters on the left. Front matter comes before the story; back matter comes after.</p></div><ArrowRight size={16}/></button><button className={mode === 'design' ? 'current' : ''} onClick={() => { close(); design(); }}><span>2</span><div><strong>Design & preview</strong><p>Choose a style and book size. Print shows measured pages; eBook shows how the text flows for reading.</p></div><ArrowRight size={16}/></button><button onClick={() => { close(); exportBook(); }}><span>3</span><div><strong>Review & export</strong><p>Check the content findings. Download a PDF for print or EPUB for eBooks, and keep an editable project backup.</p></div><ArrowRight size={16}/></button></div><p className="local-explanation">Autosave stays in this browser on this device. It does not sync to other devices.</p><button className="primary" onClick={close}>Got it. Let me try. <Check size={16}/></button></dialog>;
}

export function ContextGuide({ mode, hasWords, sample, hide, help, next }: { mode: 'write' | 'design'; hasWords: boolean; sample: boolean; hide: () => void; help: () => void; next: () => void }) {
  return <div className="context-guide" role="region" aria-label="Next step guidance"><div className="context-guide-number">{mode === 'write' ? '1' : '2'}</div><div><strong>{mode === 'design' ? 'See what your reader will see.' : sample ? 'Try a sentence. This sample is yours to explore.' : hasWords ? 'Review your chapters, then see your book.' : 'Start with your chapter title and a few words.'}</strong><p>{mode === 'design' ? 'Choose a style on the right. Switch between print pages and eBook above.' : 'Write in the page below. Use the chapter list to organize your book.'}</p><div className="context-guide-actions"><button onClick={next}>{mode === 'write' ? 'Next: design your book' : 'Next: review exports'}<ArrowRight size={14}/></button><button onClick={help}><HelpCircle size={14}/>Quick guide</button></div></div><button className="context-guide-dismiss" aria-label="Hide getting-started guidance" title="Hide guidance; reopen it from Help" onClick={hide}><X size={16}/></button></div>;
}

export function StyleChoices({ project, select }: { project: StudioProject; select: (theme: StudioProject['design']['theme']) => void }) {
  return <div className="style-choices" aria-label="Book styles">{([
    ['literary', 'Literary', 'Classic serif. Quiet, centered openings.'],
    ['modern', 'Modern', 'Clean sans serif. Simple, left-aligned openings.'],
    ['editorial', 'Editorial', 'Serif text. Uppercase openings.'],
  ] as const).map(([theme, label, description]) => <button aria-pressed={project.design.theme === theme} aria-label={`${label} book style`} key={theme} className={`style-choice ${project.design.theme === theme ? 'selected' : ''}`} onClick={() => select(theme)}><div className={`style-page ${theme}`} aria-hidden="true"><small>CHAPTER ONE</small><strong>A new beginning</strong><p>The morning light found its way through the open window. A story was waiting to be told.</p><span>1</span></div><div><strong>{label}</strong><small>{description}</small></div>{project.design.theme === theme && <Check size={15}/>}</button>)}</div>;
}

