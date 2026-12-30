import {documentText,escape,newProject,newSection,readProject,textDocument,type StudioProject} from './model';
import {TRIMS} from './themes';
export function parseBook(xml:string){
 if(xml.length>5000000||/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('Use plain book XML without external definitions.');
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 const root=doc.documentElement;
 if(doc.querySelector('parsererror')||root.tagName!=='book'||!root.children.length)throw Error('Choose a valid BookSane XML file.');
 const b=newProject();
 b.title=root.getAttribute('title')||'Untitled book';
 b.author=root.getAttribute('author')||'';
 b.language=root.getAttribute('language')||'en';
 b.sections=Array.from(root.children).map(el=>{
  const kind=el.tagName;
  if(kind!=='chapter'&&kind!=='frontmatter'&&kind!=='backmatter'&&kind!=='part')throw Error('Unsupported section in XML.');
  const paragraphs=Array.from(el.children).map(p=>{
   if(p.tagName!=='p'||p.children.length)throw Error('Use plain text in each p element.');
   return p.textContent||'';
  });
  if(!paragraphs.length&&el.textContent?.trim())throw Error('Wrap chapter text in p elements.');
  return {...newSection(kind,el.getAttribute('title')||'Untitled chapter'),document:textDocument(paragraphs.join('\n\n'))};
 });
 return readProject(b);
}
export function structured(book:StudioProject){
 const b=readProject(book);
 const [width,height]=TRIMS[b.design.trim].size.split(' ');
 const blocks=b.sections.map(s=>({title:escape(s.title),kind:s.kind,lines:documentText(s.document).split(/\n+/).filter(Boolean).map(escape)}));
 const xml='<book title="'+escape(b.title)+'" author="'+escape(b.author)+'" language="'+b.language+'">'+blocks.map(s=>'<'+s.kind+' title="'+s.title+'">'+s.lines.map(l=>'<p>'+l+'</p>').join('')+'</'+s.kind+'>').join('')+'</book>';
 const fo='<fo:root xmlns:fo="http://www.w3.org/1999/XSL/Format"><fo:layout-master-set><fo:simple-page-master master-name="book" page-width="'+width+'" page-height="'+height+'" margin="0.75in"><fo:region-body/></fo:simple-page-master></fo:layout-master-set><fo:page-sequence master-reference="book"><fo:flow flow-name="xsl-region-body" font-family="serif" font-size="'+b.design.fontSize+'pt" line-height="'+b.design.lineHeight+'"><fo:block font-size="24pt">'+escape(b.title)+'</fo:block><fo:block>'+escape(b.author)+'</fo:block>'+blocks.map(s=>'<fo:block break-before="page" font-size="20pt" space-after="18pt">'+s.title+'</fo:block>'+s.lines.map(l=>'<fo:block text-indent="1em">'+l+'</fo:block>').join('')).join('')+'</fo:flow></fo:page-sequence></fo:root>';
 return {xml,fo};
}
