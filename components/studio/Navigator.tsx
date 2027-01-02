'use client';

import {bindingColor} from '@/lib/studio/bindings';
import { useState } from 'react';
import { ArrowDown, ArrowUp, BookMarked, Copy, GripVertical, MoreHorizontal, Plus, Target, Trash2 } from 'lucide-react';
import { PAGE_TYPES, type PageType } from '@/lib/studio/pagetypes';
import Menu from './Menu';
import { documentText, projectWords, words, type StudioProject, type StudioSection } from '@/lib/studio/model';

type Group = 'frontmatter' | 'body' | 'backmatter';
const groupOf = (s: StudioSection): Group => s.kind === 'frontmatter' ? 'frontmatter' : s.kind === 'backmatter' ? 'backmatter' : 'body';

export function todayKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }

export default function Navigator({ toolsVisible,toggleTools,project, selectedId, select, add, addPage, reorder, move, duplicate, remove }: { toolsVisible:boolean; toggleTools:()=>void;
  project: StudioProject; selectedId: string; select: (id: string) => void; add: (kind: StudioSection['kind']) => void; addPage: (type: PageType) => void;
  reorder: (sections: StudioSection[]) => void; move: (id: string, direction: number) => void; duplicate: (id: string) => void; remove: (id: string) => void;
}) {
  const [dragId, setDragId] = useState('');
  const [overId, setOverId] = useState('');
  const total = projectWords(project);
  const target = project.goals?.target || 0;
  const startToday = project.goals?.history?.[todayKey()];
  const today = startToday === undefined ? 0 : Math.max(0, total - startToday);

  function drop(targetId: string) {
    const from = project.sections.findIndex(s => s.id === dragId);
    const to = project.sections.findIndex(s => s.id === targetId);
    setDragId(''); setOverId('');
    if (from < 0 || to < 0 || from === to || groupOf(project.sections[from]) !== groupOf(project.sections[to])) return;
    const next = [...project.sections];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    reorder(next);
  }

  const groups: [Group, string, string][] = [['frontmatter', 'Front matter', 'Add front matter'], ['body', 'Chapters', 'Add chapter'], ['backmatter', 'Back matter', 'Add back matter']];
  const chapter = { label: 'Chapter', run: () => add('chapter') };
  const actions = (s: StudioSection) => {
    const at = project.sections.indexOf(s), near = (n: number) => !!project.sections[at + n] && groupOf(project.sections[at + n]) === groupOf(s);
    return [
      ...(near(-1) ? [{ label: 'Move up', icon: <ArrowUp size={17}/>, run: () => move(s.id, -1) }] : []),
      ...(near(1) ? [{ label: 'Move down', icon: <ArrowDown size={17}/>, run: () => move(s.id, 1) }] : []),
      { label: 'Duplicate', icon: <Copy size={17}/>, run: () => duplicate(s.id) },
      ...(project.sections.length > 1 ? [{ label: 'Delete', icon: <Trash2 size={17}/>, run: () => remove(s.id) }] : []),
    ];
  };
  const selected = project.sections.find(s => s.id === selectedId);
  const pages = (group: Group) => PAGE_TYPES[group].map(t => ({ label: t.title, run: () => addPage(t) }));
  return <aside className="book-navigator">
    <div className="desk-book">
      <div aria-hidden="true" style={{backgroundColor:bindingColor(project.binding)||'#154c41',color:project.binding==='Ivory'?'#573519':'#ffe1a0'}}>
        {project.cover?.thumb||project.cover?.image ? <img alt="" src={project.cover.thumb||project.cover.image}/> : <span>{project.title||'Untitled book'}</span>}
      </div>
      <div><strong>Contents</strong>{project.author&&<small>{project.author}</small>}</div>
    </div>
    <div className="phone-nav">
      <select aria-label="Go to section" value={selectedId} onChange={e => select(e.target.value)}>{groups.map(([group, label]) => <optgroup key={group} label={label}>{project.sections.filter(s => groupOf(s) === group).map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</optgroup>)}</select>
      <button className="phone-add type-toggle" aria-label="Writing tools" aria-expanded={toolsVisible} onClick={toggleTools}>Aa</button>
      <Menu label="Add a page" className="phone-add" trigger={<Plus size={20}/>} items={[chapter, ...pages('body'), ...pages('frontmatter'), ...pages('backmatter')]}/>
      {selected && <Menu label={`Options for ${selected.title}`} className="phone-add" trigger={<MoreHorizontal size={20}/>} items={actions(selected)}/>}
    </div>
    {groups.map(([group, label, name]) => <div className="section-group" key={group}>
      <div className="group-label">{label}<span className="group-adds"><Menu label={name} trigger={<Plus size={17}/>} items={group === 'body' ? [chapter, ...pages(group)] : pages(group)}/></span></div>
      {project.sections.filter(s => groupOf(s) === group).map(s => <div className={`section-row ${selectedId === s.id ? 'is-on' : ''}`} key={s.id}><button
        draggable
        onDragStart={e => { setDragId(s.id); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', s.id); }}
        onDragOver={e => { if (dragId && groupOf(project.sections.find(x => x.id === dragId)!) === group) { e.preventDefault(); setOverId(s.id); } }}
        onDragLeave={() => setOverId(o => o === s.id ? '' : o)}
        onDrop={e => { e.preventDefault(); drop(s.id); }}
        onDragEnd={() => { setDragId(''); setOverId(''); }}
        className={`section-item ${s.kind === 'part' ? 'is-part' : ''} ${selectedId === s.id ? 'selected' : ''} ${overId === s.id ? 'drop-over' : ''} ${dragId === s.id ? 'dragging' : ''}`}
        onClick={() => select(s.id)}>
        <GripVertical size={12} className="grip"/>{s.kind === 'part' && <BookMarked size={14}/>}<span>{s.title}</span>{s.kind !== 'part' && <small>{words(documentText(s.document)).toLocaleString()}</small>}
      </button><Menu label={`Options for ${s.title}`} className="section-more" trigger={<MoreHorizontal size={17}/>} items={actions(s)}/></div>)}
    </div>)}
    <div className="navigator-bottom">
      <span>{total.toLocaleString()}<small>{total === 1 ? 'word' : 'words'}</small></span>
      {target > 0 && <div className="goal" aria-label={`Writing goal: ${total} of ${target} words`}>
        <div className="goal-row"><Target size={13}/>{Math.min(100, Math.round((total / target) * 100))}% of {target.toLocaleString()}</div>
        <div className="goal-bar"><i style={{ width: `${Math.min(100, (total / target) * 100)}%` }}/></div>
        {startToday !== undefined && <small>{today.toLocaleString()} words today{project.goals?.daily ? ` · goal ${project.goals.daily.toLocaleString()}` : ''}</small>}
      </div>}
    </div>
  </aside>;
}
