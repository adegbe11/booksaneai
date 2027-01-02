import test from 'node:test';
import assert from 'node:assert/strict';
import JSZip from 'jszip';
import {newProject,newSection,textDocument,readProject} from '../lib/studio/model';
import {chooseStyle,formattedDocument} from '../lib/studio/autoformat';
import {printHtml,ebookHtml,studioEpub} from '../lib/studio/publication';
import {THEMES} from '../lib/studio/themes';

test('style selection applies automatic formatting to both editions without altering the draft',async()=>{
 const p=newProject();
 const chapter=newSection('chapter','Arrival');
 chapter.document=textDocument('   Two    boats.   \n\n***\n\nA storm.');
 chapter.document.content!.unshift({type:'heading',content:[{type:'text',text:'Arrival'}]});
 p.sections=[chapter];
 const source=JSON.stringify(p.sections);
 p.design=chooseStyle(p.design,'modern');
 assert.equal(readProject(p).design.autoFormat,true);
 const zip=await JSZip.loadAsync(await (await studioEpub(p)).arrayBuffer());
 for(const html of [printHtml(p,false),ebookHtml(p),(await zip.file('EPUB/section-0.xhtml')!.async('string'))]){
   assert.match(html,/Two boats\./);
   assert.match(html,/role="separator"/);
   assert.doesNotMatch(html,/<h2>Arrival/);
 }
 assert.equal(JSON.stringify(p.sections),source);
 p.design=chooseStyle({...p.design,autoFormat:false},'romance');
 assert.equal(formattedDocument(chapter,p.design),chapter.document);
 assert.match(ebookHtml(p),/\*\*\*/);
});
test('preserves verse, notes, code and inline styling, trims only redundant blank paragraphs',()=>{
 const p=newProject(),s=p.sections[0];
 s.document=textDocument('   \n\nA   line\n\n \n\n \n\nB\n\n ');
 const protectedBlocks=[{type:'verse',content:textDocument('   verse   ').content},{type:'paragraph',content:[{type:'footnote',attrs:{note:'keep'}}]},{type:'paragraph',content:[{type:'text',text:'  x   y',marks:[{type:'code'}]}]}];
 s.document.content!.push(...protectedBlocks);
 for(const t of THEMES)assert.equal(chooseStyle(p.design,t.id).autoFormat,true);
 assert.equal(formattedDocument(s,chooseStyle(p.design,'poetry')),s.document);
 const output=formattedDocument(s,chooseStyle(p.design,'business')).content!;
 assert.deepEqual(output.slice(-3),protectedBlocks);
 assert.equal(output.filter(b=>b.type==='paragraph'&&!b.content?.[0]?.text?.trim()&&!b.content?.[0]?.attrs).length,1);
});
