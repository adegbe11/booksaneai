import {type DocumentNode,documentText,words,studioChecks,type StudioProject} from './model';
export function analyzeBook(book:StudioProject){
 const notes=studioChecks(book);
 for(const section of book.sections){
  let level=1;
  const issues=new Set<string>();
  function visit(node:DocumentNode){
   if(node.type==='heading'){
    const next=Number(node.attrs?.level||2);
    if(next>level+1)issues.add('A heading skips a level.');
    if(!documentText(node).trim())issues.add('A heading has no text.');
    level=next;
   }
   if(node.type==='table'&&!node.content?.[0]?.content?.some(c=>c.type==='tableHeader'))issues.add('Check the first row for table headers.');
   if(node.marks?.some(m=>m.type==='link')&&/^(here|link|click here|more|read more)$/i.test(documentText(node).trim()))issues.add('Give links descriptive text.');
   if(node.type==='image'&&/^(image|photo|picture|.*\.(png|jpe?g))$/i.test(String(node.attrs?.alt||'').trim()))issues.add('Describe the image instead of using a filename or generic label.');
   node.content?.forEach(visit);
  }
  visit(section.document);
  issues.forEach(issue=>notes.push({level:'warning',message:section.title+' — '+issue,sectionId:section.id}));
 }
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
