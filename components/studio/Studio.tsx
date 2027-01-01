'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Download, Eye, FileText, FolderOpen, HelpCircle, LayoutTemplate, Maximize, MoreHorizontal, Plus, ShieldCheck, Upload, X, Sparkles, Replace, Undo2, History, MessageSquareText, PenLine, Settings2, Image as ImageIcon, Store } from 'lucide-react';
import { ManuscriptEditor } from './ManuscriptEditor';
import Comments from './Comments';
import Menu from './Menu';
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
import { defaultCover, ebookCoverBase64 } from '@/lib/studio/cover';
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
import './calm.css';

function download(blob: Blob, name: string) { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); }
function filename(project: StudioProject) { return project.title.replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-') || 'book'; }
const PANELS = { details: 'Book details', checks: 'Review your book', comments: 'Comments', history: 'Version history' };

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
    setPanel('details');setPreview(show);setSheet(true);setFocus(false);inspector.current?.scrollTo(0,0);
  }
  // On a phone or small tablet the page and its panels open as a sheet over the writing.
  const [narrow,setNarrow]=useState(false);
  const [sheet,setSheet]=useState(false);
  useEffect(()=>{const m=matchMedia('(max-width:900px)'),set=()=>setNarrow(m.matches);set();m.addEventListener('change',set);return()=>m.removeEventListener('change',set)},[]);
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
    if(mode!=='write')setSheet(false);
  },[project?.id,mode]);
  useEffect(()=>{
    if(panel!=='details')setFocus(false);
    inspector.current?.scrollTo(0,0);
  },[panel]);
  function open(p: StudioProject) { setFocus(false); setPreview(true); setProject(p); latest.current = p; setSampleActive(false); try { setGuideVisible((p.sections.length===1 || projectWords(p)===0) && localStorage.getItem(`booksane-guide-hidden-${p.id}`) !== 'yes'); } catch { setGuideVisible(true); } setSelectedId(p.sections.find(s => s.kind === 'chapter')?.id || p.sections[0]?.id || ''); setEditorEpoch(e => e + 1); setMode('write'); setPanel('details'); setSheet(false); snapshotTime.current = 0; }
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
  function move(id: string, direction: number) { change(p => { const sections = [...p.sections]; const i = sections.findIndex(s => s.id === id); const next = i + direction; const g = (k: string) => k === 'part' ? 'chapter' : k; if (next < 0 || next >= sections.length || g(sections[next].kind) !== g(sections[i].kind)) return p; [sections[i], sections[next]] = [sections[next], sections[i]]; return { ...p, sections }; }); }
  function duplicate(id: string) { const from = project?.sections.find(s => s.id === id); if (!from) return; const copy = { ...from, id: crypto.randomUUID(), title: `${from.title} (copy)` }; change(p => { const sections = [...p.sections]; sections.splice(sections.findIndex(s => s.id === id) + 1, 0, copy); return { ...p, sections }; }); setSelectedId(copy.id); }
  function remove(id: string) { const gone = project?.sections.find(s => s.id === id); if (!project || !gone || project.sections.length <= 1 || !window.confirm(`Delete “${gone.title}”? Saved versions remain in history.`)) return; const at = project.sections.indexOf(gone), next = project.sections.filter(s => s.id !== id); change(p => ({ ...p, sections: p.sections.filter(s => s.id !== id) })); if (selectedId === id) setSelectedId((next[at] || next[at - 1]).id); }
  /** Opens one panel beside the writing. */
  function show(to: 'details' | 'checks' | 'comments' | 'history') { setMode('write'); inspect(false); if (to === 'history') void history(); else setPanel(to); }
  const visit = (id: string) => { setSelectedId(id); setMode('write'); setSheet(false); };
  const waiting = project?.comments?.filter(c => !c.done).length || 0;
  async function history() { setPanel('history'); if (project) { try { setSnapshots(await projectSnapshots(project.id)); } catch { setNotice('Could not load version history.'); } } }

  return <div className={`booksane-studio premium workspace-mode-${mode} ${focus ? 'is-focus' : ''}`}>
    <input ref={fileRef} type="file" accept=".docx,.txt,.booksane,.json" hidden onChange={e => void handleFile(e.target.files?.[0])}/>
    {notice && <div className="studio-notice" role="alert"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice('')}><X size={16}/></button></div>}
    {setupOpen && <BookSetup close={() => setSetupOpen(false)} create={(title, author) => { const book = newProject(); book.title = title; book.author = author; setSetupOpen(false); open(book); }}/>} 
    {findOpen && project && <FindReplace project={project} close={() => setFindOpen(false)} apply={(next, count) => { change(() => next); setEditorEpoch(e => e + 1); setFindOpen(false); setNotice(`Replaced ${count} ${count === 1 ? 'match' : 'matches'}.`); }}/>}
    {boxOpen && <BoxSetDialog projects={projects} close={() => setBoxOpen(false)} create={book => { setBoxOpen(false); open(book); }}/>}
    {importOpen && <ImportWelcome busy={importing} close={() => setImportOpen(false)} choose={() => fileRef.current?.click()} importFile={file => void handleFile(file)}/>}
    {!project ? <>
      <Library drop={file=>{if(!importing)void handleFile(file)}} projects={projects} loading={loading} query={query} setQuery={setQuery} open={open} create={() => setSetupOpen(true)} importBook={() => setImportOpen(true)} sample={() => { open(newProject(true)); setGuideVisible(true); setSampleActive(true); }} boxSet={() => setBoxOpen(true)}/>
    </> : <>
      <header className="workspace-header"><button className="icon-button" aria-label="Back to library" title="Back to library" onClick={() => void back()}><ArrowLeft size={18}/></button><button className="header-book" title="Book details" onClick={() => show('details')}><strong>{project.title}</strong><span className="save-label"><span className={`status-dot ${saveState === 'Save failed' ? 'error' : ''}`}/>{saveState}</span></button><div className="workspace-modes"><button aria-current={mode === 'write' ? 'page' : undefined} className={mode === 'write' ? 'active' : ''} onClick={() => setMode('write')}><PenLine size={14}/>Write</button><button aria-current={mode === 'design' ? 'page' : undefined} className={mode === 'design' ? 'active' : ''} onClick={() => { setMode('design'); setPanel('details'); }}><LayoutTemplate size={14}/>Design</button><button aria-current={mode === 'cover' ? 'page' : undefined} className={mode === 'cover' ? 'active' : ''} onClick={() => setMode('cover')}><ImageIcon size={14}/>Cover</button><button aria-current={mode === 'store' ? 'page' : undefined} className={mode === 'store' ? 'active' : ''} onClick={() => setMode('store')}><Store size={14}/>Store</button></div><div className="header-end"><Menu label="More" className="icon-button" trigger={<MoreHorizontal size={20}/>} items={[
          { label: 'Book details', hint: narrow ? `${project.title} · ${saveState}` : `${projectWords(project).toLocaleString()} words, title, author, goal`, icon: <Settings2 size={18}/>, run: () => show('details') },
          { label: 'Find and replace', hint: 'In the whole book', icon: <Replace size={18}/>, run: () => setFindOpen(true) },
          { label: 'Review your book', hint: findings.length ? `${findings.length} ${findings.length === 1 ? 'thing' : 'things'} to check` : 'Nothing to fix', icon: <ShieldCheck size={18}/>, run: () => show('checks') },
          { label: 'Comments', hint: waiting ? `${waiting} open` : 'Notes for you or your editor', icon: <MessageSquareText size={18}/>, run: () => show('comments') },
          { label: 'Version history', hint: 'Go back to an earlier save', icon: <History size={18}/>, run: () => show('history') },
          ...(project.importReport ? [{ label: 'Import report', hint: 'What came in from your file', icon: <Upload size={18}/>, run: () => setReportOpen(true) }] : []),
          { label: 'Getting started help', hint: 'The whole book in three stages', icon: <HelpCircle size={18}/>, run: () => setHelpOpen(true) },
        ]}/><button className="primary export-trigger" aria-label="Export book" title="Export book" onClick={() => setExportOpen(true)}><Download size={15}/><span className="export-label">Export book</span></button></div></header>
      {mode === 'store' ? <div className="workspace-body design"><StoreStudio project={project} change={change}/></div> : mode === 'cover' ? <div className="workspace-body design"><CoverStudio project={project} change={change} proof={() => setProofOpen(true)}/></div> : mode === 'design' ? <div className="workspace-body design"><DesignStudio project={project} change={change} selectedId={selectedId} select={setSelectedId}/></div> : <div className="workspace-body">
        <Navigator project={project} selectedId={selectedId} select={setSelectedId} add={add} addPage={addPage} reorder={sections => change(p => ({ ...p, sections }))} move={move} duplicate={duplicate} remove={remove}/>
        <main className="studio-canvas">
          {guideVisible && !focus && <ContextGuide mode={mode} hasWords={projectWords(project) > 0} sample={sampleActive} hide={() => { setGuideVisible(false); try { localStorage.setItem(`booksane-guide-hidden-${project.id}`, 'yes'); } catch {} }} help={() => setHelpOpen(true)} next={() => { if (mode === 'write') { setMode('design'); setPanel('details'); } else setExportOpen(true); }}/>}
          {mode === 'write' ? selected ? <>{focus && <button className="focus-exit" onClick={() => setFocus(false)}>Exit focus</button>}
            <ManuscriptEditor key={`${selected.id}-${editorEpoch}`} section={selected} onComment={() => show('comments')} tools={narrow ? <button type="button" aria-label="Preview page" title="Preview page" onClick={() => inspect(true)}><Eye size={18}/></button> : <button type="button" aria-label="Focus" title="Focus: only your words" onClick={() => { setSheet(false); setFocus(true); }}><Maximize size={17}/></button>} onTitle={title => change(p => ({ ...p, sections: p.sections.map(s => s.id === selected.id ? { ...s, title } : s) }))} onDocument={document => change(p => ({ ...p, sections: p.sections.map(s => s.id === selected.id ? { ...s, document } : s) }))}/>
          </> : <div className="no-section"><FileText size={28}/><h2>Your manuscript starts here.</h2><button className="primary" onClick={() => add('chapter')}>Add a chapter</button></div> : null}
        </main>
        {(!narrow || sheet) && <aside ref={inspector} className="studio-inspector">{(narrow || panel !== 'details' || !preview) && <div className="panel-head"><h2>{panel === 'details' && preview ? 'Your page' : PANELS[panel]}</h2><button className="icon-button" aria-label="Close panel" title="Close" onClick={() => { setPanel('details'); setPreview(true); setSheet(false); }}><X size={18}/></button></div>}
          {panel==='details' && preview && selected && <LiveChapter select={setSelectedId} apply={design=>change(p=>({...p,design}))} project={project} id={selected.id} design={()=>setMode('design')} proof={()=>setProofOpen(true)}/>}
          {panel === 'details' ? preview && selected ? null : <div className="inspector-content"><div className="book-metadata"><label>Book title<input aria-label="Book title" value={project.title} onChange={e => change(p => ({ ...p, title: e.target.value }))}/></label><label>Subtitle<input value={project.subtitle} onChange={e => change(p => ({ ...p, subtitle: e.target.value }))} placeholder="Optional"/></label><label>Author / pen name<input aria-label="Author name" value={project.author} onChange={e => change(p => ({ ...p, author: e.target.value }))} placeholder="Your name"/></label><label>Language<select value={project.language} onChange={e => change(p => ({ ...p, language: e.target.value }))}><option value="en">English</option><option value="fr">French</option><option value="es">Spanish</option><option value="de">German</option><option value="pt">Portuguese</option></select></label>
            </div><PublishingPanel project={project} change={change}/>
          </div> : panel === 'comments' ? <div className="inspector-content"><Comments comments={project.comments} sections={project.sections} sectionId={selectedId} author={project.author} select={visit} change={comments => change(p => ({ ...p, comments }))}/><a className="preview-link" href={`/room?book=${encodeURIComponent(project.id)}`}>Invite an editor or coauthor <ArrowRight size={14}/></a></div> : panel === 'checks' ? <div className="inspector-content">{findings.length ? findings.map((f, i) => <button className={`finding ${f.level}`} key={i} onClick={() => { if (f.sectionId) visit(f.sectionId); else show('details'); }}><span className="finding-dot"/>{f.message}<ChevronRight size={14}/></button>) : <div className="checks-good"><Check size={18}/>No content issues found.</div>}<div className="review-note"><strong>What we check</strong><p>Title, author, empty sections, and image descriptions. Printer approval and full EPUB accessibility require additional validation.</p></div><button className="secondary" onClick={startTidy}><Sparkles size={14}/>Tidy up manuscript</button><button className="secondary" onClick={() => setExportOpen(true)}>Review exports <ArrowRight size={14}/></button></div> : <div className="inspector-content"><p className="inspector-description">Up to ten saves on this device. Restoring creates a new current revision.</p><button className="secondary" onClick={async () => { try { await saveProject(project, true); await history(); setNotice('Checkpoint saved.'); } catch { setNotice('Could not save a checkpoint. Download a project backup.'); } }}><Plus size={14}/>Save checkpoint</button>{snapshots.map(snapshot => <button className="snapshot" key={snapshot.id} onClick={() => { change(() => ({ ...snapshot.project, revision: project.revision, id: project.id })); setSelectedId(snapshot.project.sections[0]?.id || ''); setEditorEpoch(e => e + 1); setNotice('Version restored. Your next save creates a new revision.'); }}><History size={15}/><span>{new Date(snapshot.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}<small>{projectWords(snapshot.project).toLocaleString()} words · Revision {snapshot.project.revision}</small></span><Undo2 size={14}/></button>)}</div>}
        </aside>}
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
  return <div className="studio-modal-backdrop"><div className="studio-modal export-modal" role="dialog" aria-modal="true" aria-label="Export book"><button className="modal-close" aria-label="Close export" onClick={close}><X size={18}/></button><Booksy pose="cheer" size={92} className="dialog-buddy"/><span className="eyebrow">EXPORT</span><h2>Export your book</h2><p>{project.title} · {projectWords(project).toLocaleString()} words</p><button className="proof-cta" onClick={async()=>{try{await saveProject({...project,cover:project.cover||defaultCover()},true);location.assign('/format?book='+encodeURIComponent(project.id))}catch{notify('Save failed. Download a backup before continuing.')}}}><Download size={18}/><span><strong>Finish & download publishing kit</strong></span><ArrowRight size={15}/></button><button className="proof-cta" onClick={proof}><ShieldCheck size={18}/><span><strong>Check print layout</strong></span><ArrowRight size={15}/></button><h3 className="formatHeading">Choose a file format</h3><div className="export-options"><button disabled={!!busy || findings.some(f => f.level === 'error')} onClick={() => void run('pdf')}><BookOpen size={24}/><strong>Print interior · PDF</strong><span>For paperbacks and hardcovers. Includes page numbers, running heads and contents.</span><small>{busy === 'pdf' ? 'Composing PDF…' : local?'Print or save as PDF':'Download PDF'}<ArrowRight size={14}/></small></button>{pdfxReady && <button disabled={!!busy || findings.some(f => f.level === 'error')} onClick={() => void run('pdfx')}><BookOpen size={24}/><strong>Print interior · PDF/X-1a</strong><span>For printers that ask for PDF/X, such as IngramSpark. Black ink text, CMYK.</span><small>{busy === 'pdfx' ? 'Converting…' : 'Download PDF/X-1a'}<ArrowRight size={14}/></small></button>}<button disabled={!!busy || findings.some(f => f.level === 'error')} onClick={() => void run('epub')}><FileText size={24}/><strong>Reading edition · EPUB</strong><span>For ebook readers. Text adapts to the screen and includes your images.</span><small>{busy === 'epub' ? 'Building EPUB…' : 'Download EPUB'}<ArrowRight size={14}/></small></button></div><label className="epub-target">Ebook store<select aria-label="Ebook store" value={target} onChange={e => setTarget(e.target.value as EpubTarget)}><option value="universal">All stores</option>{(Object.keys(STORE_NAMES) as (keyof typeof STORE_NAMES)[]).map(s => <option key={s} value={s}>{STORE_NAMES[s]}</option>)}</select></label><div className="export-review"><ShieldCheck size={20}/><div><strong>{findings.length ? `${findings.length} ${findings.length === 1 ? 'item' : 'items'} to review` : 'Content checks passed'}</strong><p>{findings.length ? findings.slice(0, 3).map(f => f.message).join(' ') : 'Your title, author, sections, and image descriptions have been checked.'}</p></div></div><p className="small-note">Check every file with your printer or store before you publish.</p><button className="backup-button" disabled={!!busy} onClick={() => void run('project')}><FolderOpen size={17}/>Download editable project <Download size={15}/></button>{result && <p className="export-result" role="status">{result}</p>}<button className="report-download" onClick={() => { download(new Blob([JSON.stringify({ project: project.title, revision: project.revision, generatedAt: new Date().toISOString(), contentFindings: findings, validation: { epubcheck: 'not run', accessibility: 'not reviewed', pdfx: 'not certified', printerApproval: 'not checked' } }, null, 2)], { type: 'application/json' }), `${filename(project)}-review.json`); notify('Export review downloaded.'); }}>Download this revision’s review record</button></div></div>;
}
