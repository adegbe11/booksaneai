'use client';
import {useState,type CSSProperties} from 'react';
import {TRIMS,coverSize,trimInches,type TrimId} from '@/lib/studio/themes';
import './calculator.css';

const SIZES = (Object.keys(TRIMS) as TrimId[]).filter(id => !TRIMS[id].use.startsWith('Custom'));
const inches = (v:number) => v.toFixed(3)+' in', mm = (v:number) => (v*25.4).toFixed(1)+' mm';

export default function CoverCalculator(){
 const [trim,setTrim] = useState<TrimId>('6x9'),[typed,setTyped] = useState('300'),[paper,setPaper] = useState<'white'|'cream'>('cream');
 const pages = Math.round(Number(typed)), bad = !typed.trim()||!Number.isFinite(pages)||pages<24||pages>828;
 const size = coverSize(trim,bad?300:pages,paper), [w,h] = trimInches(trim);
 return <section className="cc" aria-label="Cover calculator">
 <div className="cc-ask">
 <label>Trim size<select value={trim} onChange={e => setTrim(e.target.value as TrimId)}>{SIZES.map(id => <option key={id} value={id}>{TRIMS[id].label}</option>)}</select></label>
 <label>Page count<input inputMode="numeric" value={typed} aria-invalid={bad} aria-describedby="ccHelp" onFocus={e => e.target.select()} onChange={e => setTyped(e.target.value.replace(/\D/g,'').slice(0,4))}/></label>
 <label>Paper<select value={paper} onChange={e => setPaper(e.target.value as 'white'|'cream')}><option value="cream">Cream</option><option value="white">White</option></select></label>
 </div>
 <p id="ccHelp" className="cc-help" role="status">{bad?'Enter a page count from 24 to 828.':size.pages!==pages?`Counted as ${size.pages} pages, because every sheet has two sides.`:''}</p>
 <dl className={bad?'is-off':undefined} aria-live="polite">
 <div><dt>Spine width</dt><dd>{bad?'–':inches(size.spine)}<small>{bad?'':mm(size.spine)}</small></dd></div>
 <div><dt>Full cover size</dt><dd>{bad?'–':`${size.width.toFixed(3)} × ${size.height.toFixed(3)} in`}<small>{bad?'':`${mm(size.width)} × ${mm(size.height)}`}</small></dd></div>
 <div><dt>Pixels at 300 DPI</dt><dd>{bad?'–':`${Math.ceil(size.width*300)} × ${Math.ceil(size.height*300)}`}<small>{bad?'':size.spineText?'Long enough for spine text':'Too thin for spine text'}</small></dd></div>
 </dl>
 <div className={'cc-cover'+(bad?' is-off':'')} aria-hidden="true" style={{aspectRatio:`${size.width}/${size.height}`,'--bx':(.125/size.width*100)+'%','--by':(.125/size.height*100)+'%'} as CSSProperties}>
 <div><span style={{flexGrow:w}}>Back</span><b style={{flexGrow:size.spine}}/><span style={{flexGrow:w}}>Front</span></div></div></section>;
}
