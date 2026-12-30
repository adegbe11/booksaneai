import JSZip from 'jszip';
import {STORES, type StudioProject} from './model';
import {studioEpub, type EpubTarget} from './publication';

export async function inspectEdition(bytes:ArrayBuffer) {
 const z=await JSZip.loadAsync(bytes,{checkCRC32:true});
 const required=['META-INF/container.xml','EPUB/package.opf','EPUB/nav.xhtml','EPUB/title.xhtml','EPUB/book.css','EPUB/section-0.xhtml'];
 if(await z.file('mimetype')?.async('string')!=='application/epub+zip'||required.some(path=>!z.file(path)))throw Error('Missing EPUB components.');
 const nav=await z.file('EPUB/nav.xhtml')!.async('string');
 for(const [,path] of nav.matchAll(/href="([^"#]+)"/g))if(!z.file('EPUB/'+path))throw Error('Broken EPUB navigation: '+path);
}

export async function publishingKit(book:StudioProject,pdf:Blob|null,report:string,progress:(s:string)=>void=()=>{},covers?:{jpeg:string;wrap?:Blob}){
 if(pdf && (await pdf.slice(0,5).text()!=='%PDF-'||!(await pdf.slice(-1024).text()).includes('%%EOF')))throw Error('Incomplete PDF. Please retry.');
 const zip=new JSZip();
 if(covers?.jpeg)zip.file('covers/ebook.jpg',covers.jpeg,{base64:true});
 if(covers?.wrap)zip.file('covers/print-wrap-proof.pdf',await covers.wrap.arrayBuffer());
 if(pdf)zip.file('print/interior-proof.pdf',await pdf.arrayBuffer());
 zip.file('source/book.booksane',JSON.stringify(book));
 const editions:EpubTarget[]=['universal',...STORES];
 for(const target of editions){
  progress('Checking '+target+' EPUB…');
  const bytes=await (await studioEpub(book,target,covers?.jpeg)).arrayBuffer();
  await inspectEdition(bytes);
  zip.file('ebooks/'+target+'.epub',bytes);
 }
 zip.file('READ-ME.txt',[book.title,book.author,'',report,'',!pdf?'Interior omitted. Use Print or save as PDF in BookSane.':covers?.wrap?'Print cover and interior are separate proofs. Check the spine against your printer template.':'Interior proof only. Prepare a print cover separately.','Store editions filter configured review links. Without store links, the text can be identical.','EPUB checks cover ZIP integrity, essential files and navigation targets. Run EPUBCheck and review the files on your intended devices.','Keep the editable backup private. Upload only the appropriate publication file.'].join('\n'));
 progress('Packing files…');
 return zip.generateAsync({type:'blob'});
}
