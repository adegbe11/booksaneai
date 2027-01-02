import type {DocumentNode, StudioProject, StudioSection} from './model';

type Design=StudioProject['design'];
const verseStyles=new Set(['poetry','line-break','sonnet','haiku','elegy','white-space','cadence']);

export function chooseStyle(design:Design,theme:string):Design {
  return {...design,theme,autoFormat:design.autoFormat??true};
}

// Format a derived copy only. Editorial changes must never be written back to the draft.
export function formattedDocument(section:StudioSection,design:Design):DocumentNode {
  const doc=section.document;
  if(!design.autoFormat||section.kind!=='chapter'||verseStyles.has(design.theme))return doc;
  const output:DocumentNode[]=[];
  let gap:DocumentNode|undefined;
  for(const block of doc.content||[]){
    const runs=block.content||[];
    const plain=runs.every(r=>r.type==='text'&&!r.marks?.some(m=>m.type==='code'||m.type==='link'));
    if(plain&&block.type==='heading'&&!output.length&&runs.map(r=>r.text).join('').trim()===section.title.trim())continue;
    let next=block;
    if(plain&&block.type==='paragraph'){
      const text=runs.map(r=>r.text).join('');
      if(/^[ \t]*$/.test(text)){gap=block;continue}
      if(/^[ \t]*\*(?:[ \t]*\*){2}[ \t]*$/.test(text)&&runs.every(r=>!r.marks?.length)){
        next={type:'horizontalRule'};
      }else{
        let afterSpace=true;
        const content:DocumentNode[]=[];
        for(const run of runs){
          let value=(run.text||'').replace(/[ \t]+/g,' ');
          if(afterSpace)value=value.replace(/^ /,'');
          if(!value)continue;
          afterSpace=value.endsWith(' ');
          content.push({...run,text:value});
        }
        const last=content.at(-1);
        if(last?.text?.endsWith(' ')){
          last.text=last.text.slice(0,-1);
          if(!last.text)content.pop();
        }
        next={...block,content};
      }
    }
    const previous=output.at(-1);
    if(gap&&previous&&previous.type!=='horizontalRule'&&next.type!=='horizontalRule'&&previous.type!=='heading')output.push(gap);
    gap=undefined;
    output.push(next);
  }
  return {...doc,content:output};
}
