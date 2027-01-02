'use client';

import {artUrl,paperFor} from '@/lib/studio/paper';
import {PaperControls} from './PaperControls';
import {chooseStyle} from '@/lib/studio/autoformat';
import {useState,useEffect} from 'react';
import {openingCss,vignette,engraving,collectionOf,samples} from '@/lib/studio/editions';
import {newProject,readProject} from '@/lib/studio/model';
import './collection.css';
import { Check, ChevronDown, RotateCcw } from 'lucide-react';
import type { StudioProject } from '@/lib/studio/model';
import { justifiedDesign } from '@/lib/studio/publication';
import { CHOICES, FONTS, FONT_IDS, THEMES, TRIMS, TRIM_IDS, chapterLabel, fontFaceCss, fontStack, resolveDesign, themeById, type DesignOverrides, type ThemeDef } from '@/lib/studio/themes';

type Design = StudioProject['design'];
const FACES = fontFaceCss(FONT_IDS);

function MiniPage({ theme }: { theme: ThemeDef }) {
  const [title,excerpt]=samples[collectionOf(theme)]||samples["Literary fiction"];
  const head: React.CSSProperties = {
    fontFamily: fontStack(theme.heading),
    textTransform: theme.case === 'upper' ? 'uppercase' : undefined,
    fontVariant: theme.case === 'small-caps' ? 'small-caps' : undefined,
    fontStyle: theme.headingStyle,
    fontSize: Math.min(19, theme.headingSize * 0.62),
  };
  const paper=artUrl(paperFor({theme:theme.id}));
  const drawing=engraving(theme);
  const art=drawing||vignette(theme.composition);
  const frame=drawing?"":openingCss(theme.composition);
  const label = chapterLabel(theme.label, 1);
  const bigLabel = theme.label === 'number' || theme.label === 'roman';
  return <div className={`theme-page align-${theme.align} orn-${theme.ornament} dc-${theme.dropCap} fl-${theme.firstLine} ${theme.paragraph === 'block' ? 'block' : ''}`} style={{ fontFamily: fontStack(theme.body) }} aria-hidden="true">
    {paper&&<div style={{position:'absolute',inset:'3%',backgroundImage:'url("'+paper+'")',backgroundSize:'100% 100%',opacity:.32}}/>}
    <div className="specimen-head" style={{borderLeft:frame.includes("border-left")?"1px solid":undefined,borderTop:frame.includes("border-top")?"1px solid":undefined,border:!drawing&&theme.composition==="seal"?"1px solid":undefined,padding:frame?4:0}}>
    {label && <small className={bigLabel ? 'big' : ''} style={bigLabel ? { fontFamily: fontStack(theme.heading) } : undefined}>{label}</small>}
    <strong style={head}>{title}</strong>
    {art?<i className="specimen-art" style={{backgroundImage:art,height:drawing?17:10}}/>:<i className="theme-orn"/>}</div>
    <p style={{whiteSpace:"pre-line",textAlign:"left"}}>{excerpt}</p>
    <span>1</span>
  </div>;
}

const styleKey='booksane.styles.v1';
type SavedStyle={name:string;design:Design};
const group=collectionOf;
const groups=Array.from(new Set(THEMES.map(group)));
export function ThemeGallery({design,change}:{design:Design;change:(design:Design)=>void}){
  const [query,search]=useState('');
  const [genre,filter]=useState('');
  const [custom,save]=useState<SavedStyle[]>([]);
  const [name,rename]=useState('');
  const [editing,edit]=useState(false);
  const [error,warn]=useState('');
  useEffect(()=>{
    try{
      const data:SavedStyle[]=JSON.parse(localStorage.getItem(styleKey)||'[]');
      save(data.filter(x=>typeof x.name==='string'&&x.design).map(x=>({name:x.name,design:readProject({...newProject(),design:x.design}).design})));
    }catch{warn('Saved styles could not be loaded.')}
  },[]);
  const matches=(value:string)=>value.toLowerCase().includes(query.trim().toLowerCase());
  const shown=THEMES.filter(t=>(!genre||group(t)===genre)&&matches([t.name,t.genre,group(t),FONTS[t.body].label,FONTS[t.heading].label].join(' ')));
  function persist(next:SavedStyle[]){
    try{localStorage.setItem(styleKey,JSON.stringify(next));save(next);warn('');return true}
    catch{warn('Could not save styles in this browser.');return false}
  }
  function apply(saved:Design){
    const {trim,gutter,recto,endBlank}=design;
    change({...chooseStyle(saved,saved.theme),trim,gutter,recto,endBlank});
  }
  return <section className="style-collection">
    <style>{FACES}</style>
    <div className="style-find">
      <input type="search" aria-label="Search styles" placeholder="Search styles or fonts" value={query} onChange={e=>search(e.target.value)}/>
      <select aria-label="Style collection" value={genre} onChange={e=>filter(e.target.value)}>
        <option value="">All styles ({THEMES.length})</option>
        <option value="saved">My styles ({custom.length})</option>
        {groups.map(g=><option key={g}>{g}</option>)}
      </select>
      <label className="style-auto" title="Tidy prose spacing, repeated blank lines and scene breaks in previews and exports. Your draft stays unchanged.">
        <input type="checkbox" checked={design.autoFormat??false} onChange={e=>change({...design,autoFormat:e.target.checked})}/> Auto-format
      </label>
      {editing?<form onSubmit={e=>{
        e.preventDefault();
        if(!name.trim())return;
        if(custom.some(c=>c.name.toLowerCase()===name.trim().toLowerCase()))return warn('Choose another name.');
        if(persist([{name:name.trim(),design},...custom])){edit(false);rename('');filter('saved');search('')}
      }}>
        <input aria-label="Style name" placeholder="Style name" autoFocus maxLength={45} value={name} onChange={e=>rename(e.target.value)}/>
        <button type="submit">Save</button><button type="button" onClick={()=>{edit(false);warn('')}}>Cancel</button>
        <small>Saved in this browser.</small>
      </form>:<button type="button" onClick={()=>edit(true)}>+ Save current style</button>}
      {error&&<small role="alert">{error}</small>}
    </div>
    {genre==='saved'?custom.filter(c=>matches(c.name)).map(c=><div className="saved-style" key={c.name}>
      <button onClick={()=>apply(c.design)}>{c.name}</button>
      <button aria-label={'Remove '+c.name} onClick={()=>{if(confirm('Remove this saved style?'))persist(custom.filter(x=>x!==c))}}>×</button>
    </div>):<div className="theme-gallery" aria-label="Book themes">
      {shown.map(t=><button key={t.id} title={t.name+' · '+FONTS[t.heading].label+' / '+FONTS[t.body].label} aria-pressed={design.theme===t.id} aria-label={t.name+' theme'} className={'theme-card '+(design.theme===t.id?'selected':'')} onClick={()=>change(chooseStyle(design,t.id))}>
        <MiniPage theme={t}/>
        <span className="theme-name">{t.name}{design.theme===t.id&&<Check size={13}/>}</span>
      </button>)}
    </div>}
    {!(genre==='saved'?custom.some(c=>matches(c.name)):shown.length)&&<p>{genre==='saved'&&!custom.length?'Save a style to use it in another book.':'No matching styles.'} <button onClick={()=>{search('');filter('')}}>Show all</button></p>}
  </section>;
}

function Pick<K extends keyof DesignOverrides>({ label, k, design, options, themeValue, set }: { label: string; k: K; design: Design; options: Record<string, string>; themeValue: string; set: (k: K, v: DesignOverrides[K] | undefined) => void }) {
  const value = design[k] as string | undefined;
  return <label>{label}<select aria-label={label} value={value ?? ''} onChange={e => set(k, (e.target.value || undefined) as DesignOverrides[K] | undefined)}>
    <option value="">Theme · {options[themeValue]}</option>
    {Object.entries(options).map(([v, name]) => <option key={v} value={v}>{name}</option>)}
  </select></label>;
}

/** Drops a setting that has gone back to its default, so the reset button knows nothing is customised. */
function without(design: Design, key: 'justify' | 'hyphenate'): Design { const next = { ...design }; if (next[key] === undefined) delete next[key]; return next; }

/** One quiet row that opens. Opening another closes it. */
export function Group({ title, now, children }: { title: string; now?: string; children: React.ReactNode }) {
  return <details className="design-group" name="design-group"><summary>{title}{now && <small>{now}</small>}<ChevronDown size={16}/></summary><div>{children}</div></details>;
}

export function DesignControls({ design, change }: { design: Design; change: (next: Design) => void }) {
  const t = themeById(design.theme);
  const r = resolveDesign(design);
  const set = <K extends keyof DesignOverrides>(k: K, v: DesignOverrides[K] | undefined) => { const next = { ...design, [k]: v }; if (v === undefined) delete next[k]; change(next); };
  const fonts = Object.fromEntries(FONT_IDS.map(id => [id, FONTS[id].label]));
  const custom = Object.keys(design).some(k => !['theme', 'trim', 'fontSize', 'lineHeight', 'recto', 'autoFormat'].includes(k));
  return <div className="design-builder">
    <Group title="Type and spacing" now={`${design.fontSize} pt · ${design.lineHeight}`}><div className="design-numbers"><label>Type size<select aria-label="Type size" value={design.fontSize} onChange={e => change({ ...design, fontSize: Number(e.target.value) })}>{[9, 10, 10.5, 11, 11.5, 12, 13, 14, 16, 18, 20].map(size => <option value={size} key={size}>{size} pt</option>)}</select></label>
      <label>Line spacing<select aria-label="Line spacing" value={design.lineHeight} onChange={e => change({ ...design, lineHeight: Number(e.target.value) })}>{[1.2, 1.3, 1.35, 1.4, 1.5, 1.65, 1.8, 2].map(size => <option value={size} key={size}>{size}</option>)}</select></label></div>
    </Group>
    <Group title="Backgrounds and borders"><PaperControls design={design} change={change}/></Group>
    <Group title="Fonts" now={FONTS[r.body].label}>
      <Pick label="Text font" k="bodyFont" design={design} options={fonts} themeValue={t.body} set={set}/>
      <Pick label="Heading font" k="headingFont" design={design} options={fonts} themeValue={t.heading} set={set}/>
    </Group>
    <Group title="Chapter openings">
      <Pick label="Chapter label" k="chapterLabel" design={design} options={CHOICES.chapterLabel} themeValue={t.label} set={set}/>
      <Pick label="Alignment" k="headingAlign" design={design} options={CHOICES.headingAlign} themeValue={t.align} set={set}/>
      <Pick label="Title style" k="headingCase" design={design} options={CHOICES.headingCase} themeValue={t.case} set={set}/>
      <Pick label="Ornament" k="ornament" design={design} options={CHOICES.ornament} themeValue={t.ornament} set={set}/>
      <Pick label="First letter" k="dropCap" design={design} options={CHOICES.dropCap} themeValue={t.dropCap} set={set}/>
      <Pick label="First line" k="firstLine" design={design} options={CHOICES.firstLine} themeValue={t.firstLine} set={set}/>
      <label className="check-label"><input type="checkbox" checked={design.recto} onChange={e => change({ ...design, recto: e.target.checked })}/>Start chapters on right-hand pages</label>
    </Group>
    <Group title="Paragraphs">
      <Pick label="Paragraphs" k="paragraph" design={design} options={CHOICES.paragraph} themeValue={t.paragraph} set={set}/>
      <Pick label="Scene break" k="sceneBreak" design={design} options={CHOICES.sceneBreak} themeValue={t.sceneBreak} set={set}/>
      <label>Text edges<select aria-label="Text edges" value={design.justify === undefined ? '' : design.justify ? 'justify' : 'left'} onChange={e => change(without({ ...design, justify: e.target.value ? e.target.value === 'justify' : undefined }, 'justify'))}>
        <option value="">Theme · {justifiedDesign({ ...design, justify: undefined }) ? 'Even on both sides' : 'Even on the left'}</option><option value="justify">Even on both sides</option><option value="left">Even on the left</option>
      </select></label>
      {justifiedDesign(design) && <label className="check-label"><input type="checkbox" checked={design.hyphenate !== false} onChange={e => change(without({ ...design, hyphenate: e.target.checked ? undefined : false }, 'hyphenate'))}/>Divide long words at line ends</label>}
    </Group>
    <Group title="Page numbers and headings">
      <Pick label="Running heads" k="runningHead" design={design} options={CHOICES.runningHead} themeValue="author-title" set={set}/>
      <label className="builder-block">Footer text<input placeholder="Optional" maxLength={40} value={design.footerText||''} onChange={e=>change({...design,footerText:e.target.value})}/></label>
      <Pick label="Page numbers" k="pageNumber" design={design} options={CHOICES.pageNumber} themeValue="center" set={set}/>
      <label className="check-label"><input type="checkbox" checked={!!design.largePrint} onChange={e => set('largePrint', e.target.checked || undefined)}/>Large print edition {r.largePrint && <small>· {r.fontSize} pt</small>}</label>
    </Group>
    {custom && <button className="reset-theme" onClick={() => change({ autoFormat:design.autoFormat, theme: design.theme, trim: design.trim, fontSize: design.fontSize, lineHeight: design.lineHeight, recto: design.recto })}><RotateCcw size={13}/>Back to {t.name} defaults</button>}
  </div>;
}

export function TrimSelect({ design, change }: { design: Design; change: (next: Design) => void }) {
  return <label>Trim size<select aria-label="Trim size" value={design.trim} onChange={e => change({ ...design, trim: e.target.value as Design['trim'] })}>
    {TRIM_IDS.map(id => <option key={id} value={id}>{TRIMS[id].label} · {TRIMS[id].use}</option>)}
  </select></label>;
}

