import {documentText,words,studioChecks,type StudioProject} from './model';
export function analyzeBook(book:StudioProject){
 const notes=studioChecks(book);
 const chapters=book.sections.filter(s=>s.kind==='chapter');
 const seen=new Set<string>();
 const sizes=chapters.map(s=>words(documentText(s.document)));
 const sorted=sizes.filter(Boolean).sort((a,b)=>a-b);
 const typical=sorted.length ? (sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2 : 0;
 chapters.forEach((s,i)=>{
  const warn=(message:string)=>notes.push({level:'warning',message,sectionId:s.id});
  const name=s.title.trim().toLowerCase().replace(/\s+/g,' ');
  if(!name||name==='untitled chapter')warn('Give chapter '+(i+1)+' a title.');
  else if(seen.has(name))warn('Repeated heading “'+s.title+'” in chapter '+(i+1)+'.');
  seen.add(name);
  if(sorted.length>=4&&sizes[i]>typical*3)warn('“'+s.title+'” is over three times the median chapter length. Check for a missing chapter break.');
  const text=documentText(s.document);
  if(/\[(?:todo|insert (?:image|figure|text)|citation needed)\]/i.test(text))warn('Check the editorial placeholder in “'+s.title+'”.');
 });
 return {notes,chapters:chapters.length,typical};
}

