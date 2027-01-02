import {useState} from 'react';
import {artUrl,paperFor,scenes,type Scene,type Scope,type Frame} from '@/lib/studio/paper';
import type {StudioProject} from '@/lib/studio/model';
type Design=StudioProject['design'];
export function PaperControls({design:d,change}:{design:Design;change:(next:Design)=>void}){
 const [error,warn]=useState('');
 const scene=paperFor(d);
 const strength=d.paperStrength??(scene==='custom'?10:32);
 const update=(fields:Partial<Design>)=>change({...d,...fields});
 return <div className="paper-settings">
  <small>Print edition only</small>
  <div className="paper-samples">
   {(Object.keys(scenes) as Scene[]).filter(s=>s!=='custom').map(s=><button type="button" key={s} aria-label={scenes[s]} title={scenes[s]} aria-pressed={scene===s} onClick={()=>update({paperArt:s})}>
    <span style={{backgroundImage:'url("'+artUrl(s)+'")'}}/><small>{scenes[s]}</small>
   </button>)}
  </div>
  <button type="button" onClick={()=>update({paperArt:undefined,paperStrength:undefined,paperFrame:undefined,paperScope:undefined,paperImage:undefined})}>Use style defaults</button>
  <label>Use your own artwork<input type="file" accept="image/png,image/jpeg" onChange={async e=>{
   const f=e.target.files?.[0];if(!f)return;
   e.target.value='';warn('');
   if(!['image/png','image/jpeg'].includes(f.type)||f.size>3000000)return warn('Choose a PNG or JPEG under 3 MB.');
   try{
    const img=await createImageBitmap(f);img.close();
    const r=new FileReader();r.onload=()=>update({paperArt:'custom',paperImage:String(r.result),paperStrength:10});r.onerror=()=>warn('Could not read the file.');r.readAsDataURL(f);
   }catch{warn('Choose a valid PNG or JPEG.')}
  }}/></label>
  {error&&<small role="alert">{error}</small>}
  {d.paperImage&&<button type="button" aria-pressed={scene==='custom'} onClick={()=>update({paperArt:'custom'})}>My artwork</button>}
  {scene!=='none'&&<label>Artwork strength · {strength}%<input type="range" min="3" max="65" value={strength} onChange={e=>update({paperStrength:Number(e.target.value)})}/></label>}
  <label>Border<select value={d.paperFrame??'none'} onChange={e=>update({paperFrame:e.target.value as Frame})}>
   <option value="none">None</option><option value="hairline">Fine line</option><option value="double">Double line</option><option value="corners">Corner marks</option>
  </select></label>
  <label>Apply to<select value={d.paperScope??'openings'} onChange={e=>update({paperScope:e.target.value as Scope})}>
   <option value="openings">Chapter openings</option><option value="chapters">All chapter pages</option><option value="all">Entire book</option>
  </select></label>
 </div>
}
