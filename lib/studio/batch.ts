import JSZip from 'jszip';
import {analyzeBook} from './analysis';
import {studioEpub} from './publication';
import {inspectEdition} from './kit';
import type {StudioProject} from './model';

export async function batchExport(books:StudioProject[],cover:(book:StudioProject)=>Promise<string|undefined>,progress:(msg:string)=>void,print?:(book:StudioProject)=>Promise<Blob>){
 if(!books.length)throw Error('Choose a book first.');
 const zip=new JSZip(),report:string[]=[];
 let incomplete=0;
 for(const [index,b] of books.entries()){
  const name=String(index+1).padStart(2,'0')+'-'+(b.title.replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,64)||'Book');
  progress('Preparing '+(index+1)+' of '+books.length+' · '+b.title);
  const folder=zip.folder(name)!;
  folder.file('source.booksane',JSON.stringify(b));
  const {notes,chapters}=analyzeBook(b);
  report.push(name+' · '+chapters+' chapters',...notes.map(n=>n.level+' — '+n.message));
  try{
   if(notes.some(n=>n.level==='error'))throw Error('Resolve manuscript errors before export.');
   const jpg=await cover(b);
   const epub=await (await studioEpub(b,'universal',jpg)).arrayBuffer();
   await inspectEdition(epub);
   folder.file('book.epub',epub);
   if(jpg)folder.file('cover.jpg',jpg,{base64:true});
   if(print){
    const pdf=await print(b);
    if(await pdf.slice(0,5).text()!=='%PDF-'||!(await pdf.slice(-1024).text()).includes('%%EOF'))throw Error('Invalid PDF response.');
    folder.file('interior.pdf',await pdf.arrayBuffer());
   }
   report.push('Export complete. Review files before publishing.');
  }catch(e){incomplete++;report.push('Incomplete — '+(e instanceof Error?e.message:'Export failed.'))}
  report.push('');
 }
 zip.file('Review.txt',report.join('\n'));
 return {blob:await zip.generateAsync({type:'blob'}),incomplete};
}
