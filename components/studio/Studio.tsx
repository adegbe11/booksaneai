'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, BookOpen, Check, ChevronRight, Download, FileText, FolderOpen, LayoutTemplate, Loader2, Plus, Search, Settings2, ShieldCheck, Upload, X, Sparkles, Replace, Undo2, Copy, Trash2, History, MessageSquareText, PenLine, Image as ImageIcon, Store } from 'lucide-react';
import { ManuscriptEditor } from './ManuscriptEditor';
import Comments from './Comments';
import { pageOfType, placePage, type PageType } from '@/lib/studio/pagetypes';
import { documentHtml, documentText, newProject, newSection, projectWords, studioChecks, words, type StudioProject, type StudioSection } from '@/lib/studio/model';
import { keepStorage, listProjects, saveProject, projectSnapshots, type ProjectSnapshot } from '@/lib/studio/store';
import { importFile, migrateRecent } from '@/lib/studio/import';
import { STORE_NAMES, studioEpub, type EpubTarget } from '@/lib/studio/publication';
import type { RecentBook } from '@/types';
import { StartingChoices, BookSetup, ImportWelcome, WorkflowHelp, ContextGuide } from './FirstBook';
import DesignStudio from './DesignStudio';
import Navigator, { todayKey } from './Navigator';
import Library from './Library';
import TidyDialog from './TidyDialog';
import CoverStudio from './CoverStudio';
import ProofDialog from './ProofDialog';
import StoreStudio from './StoreStudio';
import { ebookCoverBase64 } from '@/lib/studio/cover';
import { ALL_FIXES, autofix, type FixKind, type FixReport } from '@/lib/studio/autofix';
import { Booksy } from '@/components/site/Drawings';
import PublishingPanel from './PublishingPanel';
import FindReplace from './FindReplace';
import BoxSetDialog from './BoxSetDialog';
import './studio.css';
import './skin.css';
import LiveChapter from './LiveChapter';
import './atelier.css';
import './touch.css';

function download(blob: Blob, name: string) { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); }
function filename(project: StudioProject) { return project.title.replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-') || 'book'; }
function Logo() { return <span className="studio-logo"><span className="logo-symbol"><BookOpen size={19}/></span>BookSane</span>; }

export default function Studio() {
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [project, setProject] = useState<StudioProject | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [mode, setMode] = useState<'write' | 'design' | 'cover' | 'store'>('write');
  const [focus,setFocus]=useState(false);
  const [preview,setPreview]=useState(true);
  const inspector=useRef<HTMLElement>(null);
  useEffect(()=>{
    function escapeFocus(e:KeyboardEvent){if(e.key==='Escape')setFocus(false)}
    window.addEventListener('keydown',escapeFocus);
    return ()=>window.removeEventListener('keydown',escapeFocus);
  },[]);
  function inspect(show:boolean){
    setPanel('details');setPreview(show);inspector.current?.scrollTo(0,0);
    if(window.innerWidth<=900)inspector.current?.scrollIntoView();
  }
  const [panel, setPanel] = useState<'details' | 'checks' | 'comments' | 'history'>('details');
  const [saveState, setSaveState] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);
  const [query, setQuery] = useState('');
  const [exportOpen, setExportOpen] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [guideVisible, setGuideVisible] = useState(true);
  const [sampleActive, setSampleActive] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [proofOpen, setProofOpen] = useState(false);
  const [tidy, setTidy] = useState<{ original: StudioProject; on: FixKind[]; report: FixReport; fromImport: boolean } | null>(null);
  const [findOpen, setFindOpen] = useState(false);
  const [boxOpen, setBoxOpen] = useState(false);
  const [snapshots, setSnapshots] = useState<ProjectSnapshot[]>([]);
  const [editorEpoch, setEditorEpoch] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const latest = useRef<StudioProject | null>(null);
  const snapshotTime = useRef(0);

  useEffect(() => {
    const protect = (event: BeforeUnloadEvent) => { if (latest.current && saveState !== 'Saved on this device') { event.preventDefault(); event.returnValue = ''; } };
    window.addEventListener('beforeunload', protect);
    return () => window.removeEventListener('beforeunload', protect);
  }, [saveState]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        keepStorage();
        const all = await listProjects();
        const legacy = JSON.parse(localStorage.getItem('booksane_recent') || '[]') as RecentBook[];
        if (Array.isArray(legacy)) for (const book of legacy) {
          if (book.bookData && !all.some(p => p.id === `legacy-${book.id}`)) { const recovered = migrateRecent(book); await saveProject(recovered, true); all.push(recovered); }
        }
        if (alive) {
          const requested = new URLSearchParams(location.search).get('design');
          const saved = all.find(book => book.id === requested);
          if (saved) { open(saved); const step=new URLSearchParams(location.search).get('step'); setMode(step==='cover'||step==='write'||step==='store'?step:'design'); window.history.replaceState(null, '', location.pathname); }
        }
        if (alive) setProjects(all.sort((a, b) => b.updatedAt - a.updatedAt));
      } catch { if (alive) setNotice('Local storage is unavailable. Download a project backup before leaving.'); }
      finally { if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    latest.current = project;
    if (!project) return;
    setSaveState('Saving…');
    const timer = setTimeout(async () => {
      try {
        const checkpoint = Date.now() - snapshotTime.current > 30000;
        await saveProject(project, checkpoint);
        if (checkpoint) snapshotTime.current = Date.now();
        if (latest.current?.id === project.id && latest.current.revision === project.revision) setSaveState('Saved on this device');
        setProjects(prev => [project, ...prev.filter(p => p.id !== project.id)]);
      } catch (error) { setSaveState('Save failed'); setNotice(error instanceof Error ? error.message : 'Could not save. Download a project backup.'); }
    }, 500);
    return () => clearTimeout(timer);
  }, [project]);

  const change = useCallback((update: (p: StudioProject) => StudioProject) => setProject(prev => prev ? { ...update(prev), revision: prev.revision + 1, updatedAt: Date.now() } : prev), []);
  useEffect(() => {
    if (!project || (!project.goals?.target && !project.goals?.daily)) return;
    const key = todayKey();
    if (project.goals.history?.[key] !== undefined) return;
    change(p => ({ ...p, goals: { ...p.goals, history: { ...Object.fromEntries(Object.entries(p.goals?.history || {}).slice(-60)), [key]: projectWords(p) } } }));
  }, [project, change]);
  /** Re-runs the clean-up from the untouched original with a different set of fixes. */
  function retidy(on: FixKind[]) {
    if (!tidy) return;
    const { project: next } = autofix(tidy.original, on);
    change(p => ({ ...next, id: p.id, createdAt: p.createdAt, revision: p.revision }));
    setSelectedId(next.sections.find(s => s.kind === 'chapter')?.id || next.sections[0]?.id || '');
    setEditorEpoch(e => e + 1);
    setTidy({ ...tidy, on });
  }
  function startTidy() {
    if (!project) return;
    const original = JSON.parse(JSON.stringify(project)) as StudioProject;
    const result = autofix(original);
    setTidy({ original, on: [...ALL_FIXES], report: result.report, fromImport: false });
    change(p => ({ ...result.project, id: p.id, createdAt: p.createdAt, revision: p.revision }));
    setSelectedId(result.project.sections.find(s => s.kind === 'chapter')?.id || result.project.sections[0]?.id || '');
    setEditorEpoch(e => e + 1);
  }
  useEffect(()=>{
    window.scrollTo(0,0);
    setFocus(false);
  },[project?.id,mode]);
  useEffect(()=>{
    if(panel!=='details')setFocus(false);
    inspector.current?.scrollTo(0,0);
  },[panel]);
  function open(p: StudioProject) { setFocus(false); setPreview(true); setProject(p); latest.current = p; setSampleActive(false); try { setGuideVisible((p.sections.length===1 || projectWords(p)===0) && localStorage.getItem(`booksane-guide-hidden-${p.id}`) !== 'yes'); } catch { setGuideVisible(true); } setSelectedId(p.sections.find(s => s.kind === 'chapter')?.id || p.sections[0]?.id || ''); setEditorEpoch(e => e + 1); setMode('write'); setPanel('details'); snapshotTime.current = 0; }
  async function back() { if (project) { try { await saveProject(project, true); } catch { setNotice('Saving failed. Download your project before closing.'); return; } } setProject(null); latest.current = null; }
  async function handleFile(file?: File) {
    if (!file) return; setImporting(true);
    try {
      const imported = await importFile(file);
      setImportOpen(false);
      if (/.(docx|txt)$/i.test(file.name)) {
        // Clean the manuscript straight away; the author can switch any fix off in the next window.
        const { project: cleaned, report } = autofix(imported);
        open(cleaned);
        setTidy({ original: imported, on: [...ALL_FIXES], report, fromImport: true });
      } else { open(imported); setReportOpen(!!imported.importReport); }
    }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Could not import this file.'); }
    finally { setImporting(false); if (fileRef.current) fileRef.current.value = ''; }
  }
  const selected = project?.sections.find(s => s.id === selectedId);
  const findings = project ? studioChecks(project) : [];
  const newTitle = useRef('');
  useEffect(()=>{
    if (!selectedId || newTitle.current !== selectedId) return;
    newTitle.current = '';
    const field = document.querySelector<HTMLInputElement>('.manuscript-sheet .section-title-input');
    field?.focus();
    field?.select();
  },[selectedId]);
  const add = (kind: StudioSection['kind']) => { const section = newSection(kind, kind === 'chapter' ? `Chapter ${(project?.sections.filter(s => s.kind === 'chapter').length || 0) + 1}` : kind === 'part' ? `Part ${(project?.sections.filter(s => s.kind === 'part').length || 0) + 1}` : kind === 'frontmatter' ? 'Dedication' : 'Acknowledgments'); change(p => { const order = { frontmatter: 0, part: 1, chapter: 1, backmatter: 2 }; const sections = [...p.sections]; const index = sections.findIndex(s => order[s.kind] > order[kind]); sections.splice(index < 0 ? sections.length : index, 0, section); return { ...p, sections }; }); newTitle.current = section.id; setSelectedId(section.id); };
  function addPage(type: PageType) { if (!project) return; const section = pageOfType(type, project); change(p => ({ ...p, sections: placePage(p.sections, section) })); newTitle.current = type.kind === 'part' ? section.id : ''; setSelectedId(section.id); }
  function move(direction: number) { change(p => { const sections = [...p.sections]; const i = sections.findIndex(s => s.id === selectedId); const next = i + direction; const g = (k: string) => k === 'part' ? 'chapter' : k; if (next < 0 || next >= sections.length || g(sections[next].kind) !== g(sections[i].kind)) return p; [sections[i], sections[next]] = [sections[next], sections[i]]; return { ...p, sections }; }); }
  async function history() { setPanel('history'); if (project) { try { setSnapshots(await projectSnapshots(project.id)); } catch { setNotice('Could not load version history.'); } } }

  return <div className={`booksane-studio premium workspace-mode-${mode}`}>
    <input ref={fileRef} type="file" accept=".docx,.txt,.booksane,.json" hidden onChange={e => void handleFile(e.target.files?.[0])}/>
    {notice && <div className="studio-notice" role="alert"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice('')}><X size={16}/></button></div>}
    {setupOpen && <BookSetup close={() => setSetupOpen(false)} create={(title, author) => { const book = newProject(); book.title = title; book.author = author; setSetupOpen(false); open(book); }}/>} 
    {findOpen && project && <FindReplace project={project} close={() => setFindOpen(false)} apply={(next, count) => { change(() => next); setEditorEpoch(e => e + 1); setFindOpen(false); setNotice(`Replaced ${count} ${count === 1 ? 'match' : 'matches'}.`); }}/>}
    {boxOpen && <BoxSetDialog projects={projects} close={() => setBoxOpen(false)} create={book => { setBoxOpen(false); open(book); }}/>}
    {importOpen && <ImportWelcome busy={importing} close={() => setImportOpen(false)} choose={() => fileRef.current?.click()} importFile={file => void handleFile(file)}/>}
    {!project ? <>
      <Library drop={file=>{if(!importing)void handleFile(file)}} projects={projects} loading={loading} query={query} setQuery={setQuery} open={open} create={() => setSetupOpen(true)} importBook={() => setImportOpen(true)} sample={() => { open(newProject(true)); setGuideVisible(true); setSampleActive(true); }} boxSet={() => setBoxOpen(true)}/>
    </> : <>
      <header className="workspace-header"><button className="icon-button" aria-label="Back to library" onClick={() => void back()}><ArrowLeft size={18}/></button><Logo/><span className="header-divider"/><div className="header-book-title">{project.title}<span className="save-label"><span className={`status-dot ${saveState === 'Save failed' ? 'error' : ''}`}/>{saveState}</span></div><div className="workspace-modes"><button className={mode === 'write' ? 'active' : ''} onClick={() => setMode('write')}><PenLine size={14}/>Write</button><button className={mode === 'design' ? 'active' : ''} onClick={() => { setMode('design'); setPanel('details'); }}><LayoutTemplate size={14}/>Design</button><button className={mode === 'cover' ? 'active' : ''} onClick={() => setMode('cover')}><ImageIcon size={14}/>Cover</button><button className={mode === 'store' ? 'active' : ''} onClick={() => setMode('store')}><Store size={14}/>Store</button></div><button className="icon-button find-trigger" aria-label="Find and replace" title="Find and replace" onClick={() => setFindOpen(true)}><Replace size={17}/></button><button className="workspace-help icon-button" aria-label="Getting started help" title="Getting started help" onClick={() => setHelpOpen(true)}><BookOpen size={17}/></button><button className="primary export-trigger" aria-label="Export book" title="Export book" onClick={() => setExportOpen(true)}><Download size={15}/><span className="export-label">Export book</span></button></header>
      {mode === 'store' ? <div className="workspace-body design"><StoreStudio project={project} change={change}/></div> : mode === 'cover' ? <div className="workspace-body design"><CoverStudio project={project} change={change} proof={() => setProofOpen(true)}/></div> : mode === 'design' ? <div className="workspace-body design"><DesignStudio project={project} change={change} selectedId={selectedId} select={setSelectedId}/></div> : <div className={focus?"workspace-body isFocused":"workspace-body"}>
        <Navigator project={project} selectedId={selectedId} select={setSelectedId} add={add} addPage={addPage} reorder={sections => change(p => ({ ...p, sections }))} findings={findings.length} openChecks={() => setPanel('checks')} importReport={project.importReport ? () => setReportOpen(true) : undefined}/>
        <main className="studio-canvas">
          {guideVisible && !focus && <ContextGuide mode={mode} hasWords={projectWords(project) > 0} sample={sampleActive} hide={() => { setGuideVisible(false); try { localStorage.setItem(`booksane-guide-hidden-${project.id}`, 'yes'); } catch {} }} help={() => setHelpOpen(true)} next={() => { if (mode === 'write') { setMode('design'); setPanel('details'); } else setExportOpen(true); }}/>}
          {mode === 'write' ? selected ? <><div className="canvas-breadcrumb"><button className="focusToggle" aria-pressed={focus} onClick={()=>setFocus(!focus)}>{focus?"Exit focus":"Focus"}</button><button className="mobileProof" onClick={()=>inspect(true)}>Preview</button><span>{project.title}</span><ChevronRight size={13}/><span>{selected.title}</span><div className="section-tools"><button aria-label="Move section up" onClick={() => move(-1)}><ArrowUp size={14}/></button><button aria-label="Move section down" onClick={() => move(1)}><ArrowDown size={14}/></button><button aria-label="Duplicate section" onClick={() => { const duplicate = { ...selected, id: crypto.randomUUID(), title: `${selected.title} (copy)` }; change(p => { const sections = [...p.sections]; sections.splice(sections.findIndex(s => s.id === selected.id) + 1, 0, duplicate); return { ...p, sections }; }); setSelectedId(duplicate.id); }}><Copy size={14}/></button><button aria-label="Delete section" disabled={project.sections.length <= 1} onClick={() => { if (!window.confirm(`Delete “${selected.title}”? Saved versions remain in history.`)) return; const next = project.sections.filter(s => s.id !== selected.id); change(p => ({ ...p, sections: next })); setSelectedId(next[0]?.id || ''); }}><Trash2 size={14}/></button></div></div>
            <ManuscriptEditor key={`${selected.id}-${editorEpoch}`} section={selected} onTitle={title => change(p => ({ ...p, sections: p.sections.map(s => s.id === selected.id ? { ...s, title } : s) }))} onDocument={document => change(p => ({ ...p, sections: p.sections.map(s => s.id === selected.id ? { ...s, document } : s) }))}/>
          </> : <div className="no-section"><FileText size={28}/><h2>Your manuscript starts here.</h2><button className="primary" onClick={() => add('chapter')}>Add a chapter</button></div> : null}
          <div className="canvas-status"><span>{selected ? `${words(documentText(selected.document)).toLocaleString()} words in this section` : 'Book preview'}</span><span>{mode === 'write' ? projectWords(project).toLocaleString()+' words in book' : 'Measured layout · local fonts'}</span></div>
        </main>
        <aside ref={inspector} className="studio-inspector"><div className="inspector-tabs"><button className={preview && panel==='details'?'active':''} onClick={()=>inspect(true)}>Preview</button><button className={!preview && panel === 'details' ? 'active' : ''} onClick={()=>inspect(false)}>Details</button><button className={panel === 'checks' ? 'active' : ''} onClick={() => setPanel('checks')}>Review</button><button aria-label={`Comments${project.comments?.some(c => !c.done) ? `, ${project.comments.filter(c => !c.done).length} open` : ''}`} title="Comments" className={panel === 'comments' ? 'active' : ''} onClick={() => setPanel('comments')}><MessageSquareText size={16}/>{!!project.comments?.some(c => !c.done) && <b>{project.comments.filter(c => !c.done).length}</b>}</button><button aria-label="Version history" className={panel === 'history' ? 'active' : ''} onClick={() => void history()}><History size={15}/></button></div>
          {panel==='details' && preview && selected && <LiveChapter select={setSelectedId} apply={design=>change(p=>({...p,design}))} project={project} id={selected.id} design={()=>setMode('design')} proof={()=>setProofOpen(true)}/>}
          {panel === 'details' ? <div className="inspector-content"><div className="book-metadata"><span className="eyebrow">BOOK DETAILS</span><h2>Your book.</h2><p className="inspector-description">Use a working title. You can change these details at any time.</p><label>Book title<input aria-label="Book title" value={project.title} onChange={e => change(p => ({ ...p, title: e.target.value }))}/></label><label>Subtitle<input value={project.subtitle} onChange={e => change(p => ({ ...p, subtitle: e.target.value }))} placeholder="Optional"/></label><label>Author / pen name<input aria-label="Author name" value={project.author} onChange={e => change(p => ({ ...p, author: e.target.value }))} placeholder="Your name"/></label><label>Language<select value={project.language} onChange={e => change(p => ({ ...p, language: e.target.value }))}><option value="en">English</option><option value="fr">French</option><option value="es">Spanish</option><option value="de">German</option><option value="pt">Portuguese</option></select></label>
            </div><PublishingPanel project={project} change={change}/><button className="preview-link" onClick={() => setMode('design')}>Design & preview your book <ArrowRight size={14}/></button>
          </div> : panel === 'comments' ? <div className="inspector-content"><h2>Comments.</h2><Comments comments={project.comments} sections={project.sections} sectionId={selectedId} author={project.author} select={id => { setSelectedId(id); setMode('write'); }} change={comments => change(p => ({ ...p, comments }))}/><a className="preview-link" href={`/room?book=${encodeURIComponent(project.id)}`}>Invite an editor or coauthor <ArrowRight size={14}/></a></div> : panel === 'checks' ? <div className="inspector-content"><div className="review-icon"><ShieldCheck size={26}/></div><h2>Review your manuscript.</h2><p className="inspector-description">Content checks for this revision. Export validation is a separate step.</p>{findings.length ? findings.map((f, i) => <button className={`finding ${f.level}`} key={i} onClick={() => { if (f.sectionId) { setSelectedId(f.sectionId); setMode('write'); } }}><span className="finding-dot"/>{f.message}{f.sectionId && <ChevronRight size={14}/>}</button>) : <div className="checks-good"><Check size={18}/>No content issues found.</div>}<div className="review-note"><strong>What we check</strong><p>Title, author, empty sections, and image descriptions. Printer approval and full EPUB accessibility require additional validation.</p></div><button className="secondary" onClick={startTidy}><Sparkles size={14}/>Tidy up manuscript</button><button className="secondary" onClick={() => setExportOpen(true)}>Review exports <ArrowRight size={14}/></button></div> : <div className="inspector-content"><span className="eyebrow">VERSION HISTORY</span><h2>Version history.</h2><p className="inspector-description">Up to ten local checkpoints. Restoring creates a new current revision.</p><button className="secondary" onClick={async () => { try { await saveProject(project, true); await history(); setNotice('Checkpoint saved.'); } catch { setNotice('Could not save a checkpoint. Download a project backup.'); } }}><Plus size={14}/>Save checkpoint</button>{snapshots.map(snapshot => <button className="snapshot" key={snapshot.id} onClick={() => { change(() => ({ ...snapshot.project, revision: project.revision, id: project.id })); setSelectedId(snapshot.project.sections[0]?.id || ''); setEditorEpoch(e => e + 1); setNotice('Version restored. Your next save creates a new revision.'); }}><History size={15}/><span>{new Date(snapshot.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}<small>{projectWords(snapshot.project).toLocaleString()} words · Revision {snapshot.project.revision}</small></span><Undo2 size={14}/></button>)}</div>}
        </aside>
      </div>}
      {helpOpen && <WorkflowHelp mode={mode === 'cover' || mode === 'store' ? 'design' : mode} sample={sampleActive} close={() => setHelpOpen(false)} write={() => { setMode('write'); setGuideVisible(true); }} design={() => { setMode('design'); setPanel('details'); setGuideVisible(true); }} exportBook={() => setExportOpen(true)}/>}
      {exportOpen && <ExportDialog project={project} close={() => setExportOpen(false)} notify={setNotice} proof={() => { setExportOpen(false); setProofOpen(true); }}/>}
      {proofOpen && <ProofDialog project={project} change={change} close={() => setProofOpen(false)} go={to => { setProofOpen(false); setMode(to.mode); if (to.sectionId) setSelectedId(to.sectionId); if (to.mode === 'write') setPanel('details'); }}/>}
      {tidy && <TidyDialog report={tidy.report} on={tidy.on} importInfo={tidy.fromImport ? project.importReport : undefined} toggle={k => retidy(tidy.on.includes(k) ? tidy.on.filter(x => x !== k) : [...tidy.on, k])} undoAll={() => { retidy([]); setTidy(null); setNotice('Back to your original manuscript.'); }} close={() => setTidy(null)}/>}
      {reportOpen && project.importReport && <div className="studio-modal-backdrop"><div className="studio-modal" role="dialog" aria-modal="true" aria-label="Import report"><button className="modal-close" aria-label="Close import report" onClick={() => setReportOpen(false)}><X size={18}/></button><Booksy pose="read" size={92} className="dialog-buddy"/><span className="eyebrow">IMPORTED</span><h2>Review your import.</h2><p>{project.importReport.filename}</p><div className="import-counts"><div><strong>{project.importReport.sourceWords.toLocaleString()}</strong><span>source words</span></div><div><strong>{project.importReport.importedWords.toLocaleString()}</strong><span>imported body words</span></div></div>{project.importReport.messages.map((message, i) => <p className="import-message" key={i}>{message}</p>)}<button className="primary" onClick={() => setReportOpen(false)}>Review manuscript <ArrowRight size={14}/></button></div></div>}
    </>}
  </div>;
}


function ExportDialog({ project, close, notify, proof }: { project: StudioProject; close: () => void; notify: (message: string) => void; proof: () => void }) {
  const [busy, setBusy] = useState('');
  const [result, setResult] = useState('');
  const [target, setTarget] = useState<EpubTarget>('universal');
  const [local,setLocal]=useState(true);
  const [pdfxReady, setPdfxReady] = useState(false);
  // A fast click waits for this answer, so it gets the PDF file and not the browser's print window.
  const printsHere = useRef<Promise<boolean>>(Promise.resolve(true));
  useEffect(() => { printsHere.current = fetch('/api/publish/pdf').then(r => r.json()).then(d => {setLocal(!!d.localPrint);setPdfxReady(!!d.pdfx);return !!d.localPrint}).catch(() => true); }, []);
  const findings = studioChecks(project);
  async function run(kind: 'pdf' | 'pdfx' | 'epub' | 'project') {
    setBusy(kind); setResult('');
    try {
      if (kind === 'project') download(new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' }), `${filename(project)}.booksane`);
      if (kind === 'epub') download(await studioEpub(project, target, await ebookCoverBase64(project)), `${filename(project)}${target === 'universal' ? '' : '-' + target}.epub`);
      if(kind==='pdf'&&await printsHere.current){await (await import('@/lib/studio/print-local')).localPrint(project);setResult('Choose Save as PDF at actual size, with browser headers and footers off.');return}
      if (kind === 'pdf' || kind === 'pdfx') { const response = await fetch(kind === 'pdfx' ? '/api/publish/pdf?format=pdfx' : '/api/publish/pdf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(project) }); if (!response.ok) { const error = await response.json(); throw new Error(error.error || 'PDF export failed.'); } download(await response.blob(), `${filename(project)}-interior${kind === 'pdfx' ? '-pdfx1a' : ''}.pdf`); }
      setResult(kind === 'project' ? 'Editable project downloaded. Import it to restore your book.' : kind === 'epub' ? 'EPUB downloaded. Run EPUBCheck and review it in your reader before publishing.' : kind === 'pdfx' ? 'PDF/X-1a downloaded. Run it through your printer’s preflight before ordering.' : 'PDF downloaded from the measured layout. Review the interior against your printer’s requirements.');
    } catch (error) { setResult(error instanceof Error ? error.message : 'Export failed. Your manuscript is unchanged.'); }
    finally { setBusy(''); }
  }
  return <div className="studio-modal-backdrop"><div className="studio-modal export-modal" role="dialog" aria-modal="true" aria-label="Export book"><button className="modal-close" aria-label="Close export" onClick={close}><X size={18}/></button><Booksy pose="cheer" size={92} className="dialog-buddy"/><span className="eyebrow">EXPORT</span><h2>Export your book</h2><p>{project.title} · {projectWords(project).toLocaleString()} words</p><button className="proof-cta" onClick={async()=>{try{await saveProject(project,true);location.assign('/compare?book='+encodeURIComponent(project.id))}catch{notify('Save failed. Download a backup before continuing.')}}}><Download size={18}/><span><strong>Finish & download publishing kit</strong></span><ArrowRight size={15}/></button><button className="proof-cta" onClick={proof}><ShieldCheck size={18}/><span><strong>Check print layout</strong></span><ArrowRight size={15}/></button><h3 className="formatHeading">Choose a file format</h3><div className="export-options"><button disabled={!!busy || findings.some(f => f.level === 'error')} onClick={() => void run('pdf')}><BookOpen size={24}/><strong>Print interior · PDF</strong><span>For paperbacks and hardcovers. Includes page numbers, running heads and contents.</span><small>{busy === 'pdf' ? 'Composing PDF…' : local?'Print or save as PDF':'Download PDF'}<ArrowRight size={14}/></small></button>{pdfxReady && <button disabled={!!busy || findings.some(f => f.level === 'error')} onClick={() => void run('pdfx')}><BookOpen size={24}/><strong>Print interior · PDF/X-1a</strong><span>For printers that ask for PDF/X, such as IngramSpark. Black ink text, CMYK.</span><small>{busy === 'pdfx' ? 'Converting…' : 'Download PDF/X-1a'}<ArrowRight size={14}/></small></button>}<button disabled={!!busy || findings.some(f => f.level === 'error')} onClick={() => void run('epub')}><FileText size={24}/><strong>Reading edition · EPUB</strong><span>For ebook readers. Text adapts to the screen and includes your images.</span><small>{busy === 'epub' ? 'Building EPUB…' : 'Download EPUB'}<ArrowRight size={14}/></small></button></div><label className="epub-target">Ebook store<select aria-label="Ebook store" value={target} onChange={e => setTarget(e.target.value as EpubTarget)}><option value="universal">All stores</option>{(Object.keys(STORE_NAMES) as (keyof typeof STORE_NAMES)[]).map(s => <option key={s} value={s}>{STORE_NAMES[s]}</option>)}</select></label><div className="export-review"><ShieldCheck size={20}/><div><strong>{findings.length ? `${findings.length} ${findings.length === 1 ? 'item' : 'items'} to review` : 'Content checks passed'}</strong><p>{findings.length ? findings.slice(0, 3).map(f => f.message).join(' ') : 'Your title, author, sections, and image descriptions have been checked.'}</p></div></div><p className="small-note">Check every file with your printer or store before you publish.</p><button className="backup-button" disabled={!!busy} onClick={() => void run('project')}><FolderOpen size={17}/>Download editable project <Download size={15}/></button>{result && <p className="export-result" role="status">{result}</p>}<button className="report-download" onClick={() => { download(new Blob([JSON.stringify({ project: project.title, revision: project.revision, generatedAt: new Date().toISOString(), contentFindings: findings, validation: { epubcheck: 'not run', accessibility: 'not reviewed', pdfx: 'not certified', printerApproval: 'not checked' } }, null, 2)], { type: 'application/json' }), `${filename(project)}-review.json`); notify('Export review downloaded.'); }}>Download this revision’s review record</button></div></div>;
}
